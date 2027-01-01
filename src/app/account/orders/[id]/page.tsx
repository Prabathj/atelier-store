import type { Metadata } from "next";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ConfirmPayment } from "@/components/checkout-status";
import { CHECKOUT_COOKIE_NAME } from "@/lib/cart-count";
import { formatOrderDate, getOrderLabel, paymentLabels } from "@/lib/order-display";
import { getOrder } from "@/lib/orders";
import { formatPrice } from "@/lib/product";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Order | Atelier Store",
};

export default function OrderPage({ params }: PageProps<"/account/orders/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading your order…</p>}>
      <OrderDetails params={params} />
    </Suspense>
  );
}

/** Stripe also sends customers here after paying. That proves nothing: only the order's status does. */
async function OrderDetails({ params }: Pick<PageProps<"/account/orders/[id]">, "params">) {
  const user = await requireUser();
  const order = await getOrder((await params).id, user.id);
  if (!order) notFound();

  const { paymentStatus, shippingAddress: address } = order;
  const waiting = paymentStatus === "pending";
  const cartNeedsUpdate = (await cookies()).get(CHECKOUT_COOKIE_NAME)?.value === order.id;

  return (
    <>
      <h1 className="text-title">{paymentStatus === "paid" ? "Thank you" : "Your order"}</h1>
      {(waiting || paymentStatus === "processing" || cartNeedsUpdate) && (
        <ConfirmPayment orderId={order.id} waiting={waiting} />
      )}
      {paymentStatus === "paid" && (
        <p className="mt-2 text-muted">Your payment has gone through and your order is confirmed.</p>
      )}
      {paymentStatus === "processing" && (
        <p className="mt-2 text-muted">
          Your payment is being processed by your bank. We’ll confirm the order once it arrives.
        </p>
      )}
      {paymentStatus === "cancelled" && (
        <p className="mt-2 text-muted">
          The payment wasn’t completed, so this order was cancelled.{" "}
          <Link href="/cart" className="link text-ink">
            Go to your cart
          </Link>
        </p>
      )}

      <dl className="mt-stack border-t">
        <OrderRow label="Order">{getOrderLabel(order.id)}</OrderRow>
        <OrderRow label="Date">{formatOrderDate(order.createdAt)}</OrderRow>
        <OrderRow label="Payment">{paymentLabels[paymentStatus]}</OrderRow>
        {address && (
          <OrderRow label="Deliver to">
            {[
              order.shippingName,
              address.line1,
              address.line2,
              [address.city, address.state, address.postal_code].filter(Boolean).join(" "),
            ]
              .filter(Boolean)
              .map((line, index) => (
                <span key={index} className="block">
                  {line}
                </span>
              ))}
          </OrderRow>
        )}
      </dl>

      <h2 className="mt-stack text-heading">Items</h2>
      <ul className="mt-3 border-t">
        {order.items.map((item) => (
          <li key={JSON.stringify([item.productId, item.size])} className="flex gap-4 border-b py-4">
            <div className="media-frame aspect-portrait w-16 shrink-0 self-start">
              <Image src={item.imageUrl} alt={item.imageAlt} fill sizes="4rem" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-4">
                <h3 className="font-medium">{item.name}</h3>
                <p className="tabular-nums">{formatPrice(item.price * item.quantity)}</p>
              </div>
              <p className="text-caption text-muted">
                {item.size} · Quantity {item.quantity}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="flex justify-between gap-4 pt-4">
        <span>Shipping</span>
        <span>Free</span>
      </p>
      <p className="mt-2 flex justify-between gap-4 text-heading">
        <span>Total</span>
        <span className="tabular-nums">{formatPrice(order.total)}</span>
      </p>
    </>
  );
}

function OrderRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b py-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right break-words">{children}</dd>
    </div>
  );
}
