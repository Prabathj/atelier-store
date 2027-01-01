"use server";

// Unlike the cart actions, these need a signed-in customer. They use getSession() and not
// requireUser(), because its redirect would reach the browser as a failed request.

import { refresh } from "next/cache";
import { cookies } from "next/headers";

import type { CartActionState } from "@/app/cart/actions";
import {
  cookieOptions,
  getCartVersion,
  isSameItem,
  loadLines,
  readSavedLines,
  saveLines,
} from "@/lib/cart";
import { CHECKOUT_COOKIE_NAME } from "@/lib/cart-count";
import {
  createPaymentPage,
  endCheckout,
  getOrder,
  getPendingOrder,
  reserveOrder,
  settleOrder,
} from "@/lib/orders";
import { getSession } from "@/lib/session";

function failure(message: string): CartActionState {
  return { status: "error", message };
}

/**
 * Takes what was bought out of the cart. The checkout cookie names the order this browser is
 * paying for and is deleted here, so looking at an old order never changes a newer cart.
 */
async function finishCheckout(orderId: string, userId: string) {
  const cookieStore = await cookies();
  if (cookieStore.get(CHECKOUT_COOKIE_NAME)?.value !== orderId) return;

  const order = await getOrder(orderId, userId);
  if (order?.paymentStatus === "pending") return;

  if (order && order.paymentStatus !== "cancelled") {
    const lines = await loadLines(await readSavedLines());
    for (const line of lines) {
      line.savedQuantity -= order.items.find((item) => isSameItem(item, line))?.quantity ?? 0;
    }
    await saveLines(lines.filter(({ savedQuantity }) => savedQuantity > 0));
  }
  cookieStore.delete(CHECKOUT_COOKIE_NAME);
}

/**
 * Reserves the cart and returns the address of Stripe's payment page. `cartVersion` is what the
 * page was showing. It is only compared: prices and stock come from the database.
 */
export async function startCheckout(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  try {
    const session = await getSession();
    if (!session) {
      refresh();
      return failure("Your session has ended. Sign in to check out.");
    }
    const { user } = session;
    const cookieStore = await cookies();

    // An earlier checkout still holds its stock. End it first, or the customer's own reservation
    // would make the items look sold out.
    const pending = await getPendingOrder(user.id);
    if (pending) {
      const status = await endCheckout(pending);
      if (status === "pending") {
        return failure("Your checkout is already opening. Wait a minute, then try again.");
      }
      if (status !== "cancelled") {
        return { status: "success", url: `/account/orders/${pending.id}` };
      }
    }
    // Paid a moment ago, and this cart does not know yet.
    const lastOrderId = cookieStore.get(CHECKOUT_COOKIE_NAME)?.value;
    const lastOrder = lastOrderId ? await getOrder(lastOrderId, user.id) : undefined;
    if (lastOrder && lastOrder.paymentStatus !== "cancelled") {
      return { status: "success", url: `/account/orders/${lastOrder.id}` };
    }

    const lines = (await loadLines(await readSavedLines())).filter(({ quantity }) => quantity > 0);
    if (lines.length === 0 || formData.get("cartVersion") !== getCartVersion(lines)) {
      refresh();
      return failure("Prices or stock have changed. Check your cart, then try again.");
    }

    const order = await reserveOrder(user, lines);
    if (order === "sold-out") {
      refresh();
      return failure("Something in your cart has just sold out. Check your cart, then try again.");
    }
    if (order === "already-open") {
      return failure("Your checkout is already opening. Wait a minute, then try again.");
    }

    const url = await createPaymentPage(order, user.email, lines);
    cookieStore.set(CHECKOUT_COOKIE_NAME, order.id, { ...cookieOptions, httpOnly: true });
    return { status: "success", url };
  } catch (error) {
    console.error("Checkout failed", error);
    return failure("We couldn’t open the payment page. You have not been charged. Please try again.");
  }
}

/** Ends the checkout of a customer who came back to the cart. Their items stay in the cart. */
export async function leaveCheckout() {
  try {
    const session = await getSession();
    const orderId = (await cookies()).get(CHECKOUT_COOKIE_NAME)?.value;
    if (!session || !orderId) return;

    const order = await getOrder(orderId, session.user.id);
    if (order?.paymentStatus === "pending") await endCheckout(order);
    await finishCheckout(orderId, session.user.id);
    refresh();
  } catch (error) {
    console.error("Leaving the checkout failed", error);
  }
}

/** Asks Stripe about a payment, in case its webhook is late. Returns whether the wait is over. */
export async function confirmOrder(orderId: string): Promise<boolean> {
  try {
    const session = await getSession();
    if (!session || typeof orderId !== "string") return true;

    const order = await getOrder(orderId, session.user.id);
    if (!order) return true;

    let status = order.paymentStatus;
    if (order.stripeSessionId && (status === "pending" || status === "processing")) {
      status = (await settleOrder(order.stripeSessionId)) ?? status;
    }
    if (status === "pending") return false;

    await finishCheckout(order.id, session.user.id);
    refresh();
    return true;
  } catch (error) {
    console.error("Confirming the order failed", error);
    return false;
  }
}
