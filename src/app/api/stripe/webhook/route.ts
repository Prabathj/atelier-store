import type Stripe from "stripe";

import { env } from "@/lib/env";
import { settleOrder } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

/**
 * Stripe reports here when a checkout is paid, fails or expires. The signature proves the sender,
 * so there is no session or origin check. An event only says which session to look at:
 * settleOrder() asks Stripe for its current state, so repeated and late events do no harm.
 */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    // The signature covers the exact body, so read it as text.
    event = stripe.webhooks.constructEvent(
      await request.text(),
      signature,
      env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired":
      try {
        await settleOrder(event.data.object.id);
      } catch (error) {
        console.error(`Stripe event ${event.id} (${event.type}) failed`, error);
        // Stripe sends it again later.
        return new Response("Not processed", { status: 500 });
      }
  }
  return new Response("OK");
}
