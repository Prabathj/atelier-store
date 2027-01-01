// Server-only: orders and their payment status. Starting a checkout reserves the stock, and
// cancelling the order returns it. Only settleOrder() marks an order paid, from what Stripe says.
// Nothing here checks who is asking, so callers must check the session first.

import { and, asc, desc, eq, inArray, ne, sql } from "drizzle-orm";
import Stripe from "stripe";

import { db } from "@/db";
import { orderItems, orders, productStock, type paymentStatuses } from "@/db/schema";
import type { CartLine } from "@/lib/cart";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";

export type PaymentStatus = (typeof paymentStatuses)[number];

/** Stripe's minimum is 30 minutes from when it creates the session, so this leaves a margin. */
const CHECKOUT_MINUTES = 31;

/** How long another request may still be creating the Checkout Session of a new order. */
const SESSION_CREATION_MS = 60_000;

/** Groups these payments in the Stripe Dashboard. */
const INTEGRATION_IDENTIFIER = "atelier_store_checkout_qzvhtmkw";

/** Prices are whole dollars, and Stripe counts in cents. */
const toCents = (dollars: number) => dollars * 100;

/** The name of the database constraint that refused a query, if that is why it failed. */
function getConstraint(error: unknown): string | undefined {
  for (let current = error; current instanceof Error; current = current.cause) {
    if ("constraint" in current && typeof current.constraint === "string") return current.constraint;
  }
}

/**
 * Creates a pending order and takes its units out of stock, all or nothing. `lines` must come
 * straight from loadLines(), so that the prices are the database's.
 */
export async function reserveOrder(
  user: { id: string; email: string },
  lines: CartLine[],
): Promise<{ id: string; expiresAt: Date } | "sold-out" | "already-open"> {
  const id = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + CHECKOUT_MINUTES * 60_000);
  // Always the same order, so that two checkouts cannot block each other.
  const sorted = [...lines].sort((a, b) =>
    JSON.stringify([a.productId, a.size]) < JSON.stringify([b.productId, b.size]) ? -1 : 1,
  );

  try {
    const [, , ...updates] = await db.batch([
      db.insert(orders).values({
        id,
        userId: user.id,
        email: user.email,
        total: lines.reduce((total, { price, quantity }) => total + price * quantity, 0),
        expiresAt,
      }),
      db.insert(orderItems).values(
        sorted.map((line) => ({
          orderId: id,
          productId: line.productId,
          size: line.size,
          name: line.name,
          imageUrl: line.image,
          imageAlt: line.alt,
          price: line.price,
          quantity: line.quantity,
        })),
      ),
      // The check on the quantity refuses the whole batch if there is not enough stock.
      ...sorted.map((line) =>
        db
          .update(productStock)
          .set({ quantity: sql`${productStock.quantity} - ${line.quantity}` })
          .where(and(eq(productStock.productId, line.productId), eq(productStock.size, line.size)))
          .returning({ size: productStock.size }),
      ),
    ]);

    // The product or size was deleted a moment ago, so there was nothing to reserve.
    if (updates.some((rows) => rows.length === 0)) {
      await cancelOrder(id);
      return "sold-out";
    }
  } catch (error) {
    const constraint = getConstraint(error);
    if (constraint === "product_stock_quantity_check") return "sold-out";
    if (constraint === "orders_one_pending_per_user_idx") return "already-open";
    throw error;
  }
  return { id, expiresAt };
}

/**
 * Cancels an unpaid order and returns its units to stock. One statement, so the units are returned
 * exactly once, however often and from wherever this is called.
 */
export async function cancelOrder(orderId: string) {
  await db.execute(sql`
    with cancelled as (
      update orders set payment_status = 'cancelled'
      where id = ${orderId} and payment_status in ('pending', 'processing')
      returning id
    )
    update product_stock
    set quantity = product_stock.quantity + order_items.quantity
    from order_items
    join cancelled on cancelled.id = order_items.order_id
    where product_stock.product_id = order_items.product_id
      and product_stock.size = order_items.size
  `);
}

/**
 * Opens Stripe's payment page for a reserved order and returns its address. If that fails, the
 * order is cancelled: nobody has the address, so nobody can have paid.
 */
export async function createPaymentPage(
  order: { id: string; expiresAt: Date },
  email: string,
  lines: CartLine[],
): Promise<string> {
  let sessionId: string | undefined;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      customer_email: email,
      line_items: lines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "aud",
          unit_amount: toCents(line.price),
          product_data: {
            name: line.name,
            description: `Size: ${line.size}`,
            images: [line.image],
          },
        },
      })),
      shipping_address_collection: { allowed_countries: ["AU"] },
      // Keeps the amount in Australian dollars, so that it can be compared with the order.
      adaptive_pricing: { enabled: false },
      // Takes days to clear, and the stock would be held all that time.
      excluded_payment_method_types: ["au_becs_debit"],
      expires_at: Math.floor(order.expiresAt.getTime() / 1000),
      integration_identifier: INTEGRATION_IDENTIFIER,
      success_url: new URL(`/account/orders/${order.id}`, env.BETTER_AUTH_URL).href,
      cancel_url: new URL("/cart", env.BETTER_AUTH_URL).href,
    });
    sessionId = session.id;
    if (!session.url) throw new Error(`Checkout Session ${session.id} has no URL.`);

    // Saved before anyone can pay, so that every payment belongs to an order we know.
    const saved = await db
      .update(orders)
      .set({ stripeSessionId: session.id })
      .where(and(eq(orders.id, order.id), eq(orders.paymentStatus, "pending")))
      .returning({ id: orders.id });
    if (saved.length === 0) throw new Error(`Order ${order.id} was cancelled during checkout.`);

    return session.url;
  } catch (error) {
    await cancelOrder(order.id);
    if (sessionId) {
      await stripe.checkout.sessions.expire(sessionId).catch((expireError) => {
        console.error(`Could not expire Checkout Session ${sessionId}`, expireError);
      });
    }
    throw error;
  }
}

/**
 * Brings an order in line with its Checkout Session, as Stripe has it now. Safe to repeat and to
 * run at the same time from several places. Returns the payment status, or null if the session has
 * nothing to do with an order.
 */
export async function settleOrder(sessionId: string): Promise<PaymentStatus | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent"],
  });
  // Made by something else that uses the same Stripe account.
  if (!session.client_reference_id) return null;

  const order = await db.query.orders.findFirst({
    where: eq(orders.stripeSessionId, session.id),
  });
  if (!order) {
    // createPaymentPage() gave up on this session before anyone could open it.
    if (session.status !== "complete") return null;
    throw new Error(`Checkout Session ${session.id} is complete but belongs to no order.`);
  }

  const payment = typeof session.payment_intent === "object" ? session.payment_intent : null;

  if (session.status === "expired") {
    await cancelOrder(order.id);
  } else if (session.status === "complete" && session.payment_status !== "unpaid") {
    if (
      session.client_reference_id !== order.id ||
      session.currency !== "aud" ||
      session.amount_total !== toCents(order.total)
    ) {
      throw new Error(`Checkout Session ${session.id} does not match order ${order.id}.`);
    }
    const shipping = session.collected_information?.shipping_details;
    await db
      .update(orders)
      .set({
        paymentStatus: "paid",
        paidAt: new Date(),
        stripePaymentIntentId: payment?.id,
        shippingName: shipping?.name,
        shippingAddress: shipping?.address,
      })
      .where(and(eq(orders.id, order.id), inArray(orders.paymentStatus, ["pending", "processing"])));
  } else if (session.status === "complete") {
    // A delayed payment. The session looks the same while it is on its way and after it failed.
    if (payment?.status === "requires_payment_method" || payment?.status === "canceled") {
      await cancelOrder(order.id);
    } else {
      await db
        .update(orders)
        .set({ paymentStatus: "processing", stripePaymentIntentId: payment?.id })
        .where(and(eq(orders.id, order.id), eq(orders.paymentStatus, "pending")));
    }
  }

  const settled = await db.query.orders.findFirst({
    columns: { paymentStatus: true },
    where: eq(orders.id, order.id),
  });
  if (!settled) throw new Error(`Order ${order.id} was deleted while it was being settled.`);
  if (session.payment_status === "paid" && settled.paymentStatus !== "paid") {
    throw new Error(`Order ${order.id} is ${settled.paymentStatus} but was paid. Refund it.`);
  }
  return settled.paymentStatus;
}

/**
 * Ends a checkout the customer has left, so that its stock is available again. Returns the status
 * afterwards: `paid` if they paid first, or `pending` if the checkout is only just opening.
 */
export async function endCheckout(
  order: Pick<typeof orders.$inferSelect, "id" | "stripeSessionId" | "createdAt">,
): Promise<PaymentStatus> {
  if (!order.stripeSessionId) {
    if (Date.now() - order.createdAt.getTime() < SESSION_CREATION_MS) return "pending";
    await cancelOrder(order.id);
    return "cancelled";
  }

  try {
    await stripe.checkout.sessions.expire(order.stripeSessionId);
  } catch (error) {
    // Stripe refuses if the session is already complete or expired, and settleOrder() finds out which.
    if (!(error instanceof Stripe.errors.StripeInvalidRequestError)) throw error;
  }
  return (await settleOrder(order.stripeSessionId)) ?? "pending";
}

/** The customer's unfinished checkout. The database allows only one. */
export async function getPendingOrder(userId: string) {
  return db.query.orders.findFirst({
    where: and(eq(orders.userId, userId), eq(orders.paymentStatus, "pending")),
  });
}

/** One of the customer's own orders. Undefined if it is someone else's. */
export async function getOrder(orderId: string, userId: string) {
  return db.query.orders.findFirst({
    where: and(eq(orders.id, orderId), eq(orders.userId, userId)),
    with: { items: { orderBy: [asc(orderItems.name), asc(orderItems.size)] } },
  });
}

/** The customer's orders, newest first. Leaves out checkouts that came to nothing. */
export async function getOrders(userId: string) {
  return db.query.orders.findMany({
    where: and(eq(orders.userId, userId), ne(orders.paymentStatus, "cancelled")),
    orderBy: desc(orders.createdAt),
    with: { items: { columns: { quantity: true } } },
  });
}
