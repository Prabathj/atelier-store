import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { formatOrderDate, getOrderLabel, paymentLabels } from "@/lib/order-display";
import { getOrders } from "@/lib/orders";
import { formatPrice } from "@/lib/product";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Orders | Atelier Store",
};

export default function OrdersPage() {
  return (
    <>
      <h1 className="text-title">Orders</h1>
      <Suspense fallback={<p className="mt-stack text-muted">Loading your orders…</p>}>
        <OrderList />
      </Suspense>
    </>
  );
}

async function OrderList() {
  const user = await requireUser();
  const orders = await getOrders(user.id);

  if (orders.length === 0) {
    return (
      <>
        <p className="mt-2 text-muted">You have no orders yet.</p>
        <Link href="/new-arrivals" className="btn btn-primary mt-stack">
          See new arrivals
        </Link>
      </>
    );
  }

  return (
    <ul className="mt-stack border-t">
      {orders.map(({ id, createdAt, total, paymentStatus, items }) => {
        const units = items.reduce((sum, { quantity }) => sum + quantity, 0);
        return (
          <li key={id} className="flex justify-between gap-4 border-b py-4">
            <div>
              <h2 className="font-medium">
                <Link href={`/account/orders/${id}`} className="link">
                  Order {getOrderLabel(id)}
                </Link>
              </h2>
              <p className="text-caption text-muted">
                {formatOrderDate(createdAt)} · {units} {units === 1 ? "item" : "items"}
              </p>
            </div>
            <div className="text-right">
              <p className="tabular-nums">{formatPrice(total)}</p>
              <p className="text-caption text-muted">{paymentLabels[paymentStatus]}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
