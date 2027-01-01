// Server-only: the Stripe client. The SDK version fixes the API version, so keep the webhook
// endpoint in the Stripe Dashboard on the same one.

import Stripe from "stripe";

import { env } from "@/lib/env";

// With the SDK's retries, a request ends within half a minute. endCheckout() in src/lib/orders.ts
// relies on that.
export const stripe = new Stripe(env.STRIPE_SECRET_KEY, { timeout: 10_000, maxNetworkRetries: 1 });
