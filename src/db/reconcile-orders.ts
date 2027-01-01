// Settles orders whose webhook never arrived: npm run orders:reconcile

import { and, eq, lt, or } from "drizzle-orm";

import { db } from "@/db";
import { orders } from "@/db/schema";
import { cancelOrder, settleOrder } from "@/lib/orders";

/** Leaves the webhook time to do it first. */
const GRACE_MS = 5 * 60_000;

async function reconcile() {
  const unsettled = await db.query.orders.findMany({
    where: or(
      and(
        eq(orders.paymentStatus, "pending"),
        lt(orders.expiresAt, new Date(Date.now() - GRACE_MS)),
      ),
      eq(orders.paymentStatus, "processing"),
    ),
  });

  for (const { id, stripeSessionId } of unsettled) {
    try {
      // Without a session, the customer never got a payment page.
      const status = stripeSessionId ? await settleOrder(stripeSessionId) : "cancelled";
      if (!stripeSessionId) await cancelOrder(id);
      console.log(`${id}: ${status}`);
    } catch (error) {
      console.error(`${id}:`, error instanceof Error ? error.message : error);
      process.exitCode = 1;
    }
  }
  console.log(`Checked ${unsettled.length} orders.`);
}

reconcile().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
