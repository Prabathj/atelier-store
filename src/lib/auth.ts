import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { createAuthMiddleware } from "better-auth/api";

import { db } from "@/db";
import { CART_COOKIE_NAME, CHECKOUT_COOKIE_NAME, COUNT_COOKIE_NAME } from "@/lib/cart-count";
import { env } from "@/lib/env";

// Server code reads the session through src/lib/session.ts.
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", usePlural: true }),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      role: {
        type: ["customer", "admin"],
        required: true,
        defaultValue: "customer",
        // Without this, anyone could sign up as an admin.
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    // Server Components cannot set cookies, so a refresh there would extend the database row but
    // not the cookie. Sessions end 30 days after sign-in instead.
    disableSessionRefresh: true,
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-out") return;
      // The cart is in the browser, so without this the next person to use it would see the cart.
      for (const name of [CART_COOKIE_NAME, COUNT_COOKIE_NAME, CHECKOUT_COOKIE_NAME]) {
        ctx.setCookie(name, "", { path: "/", maxAge: 0 });
      }
    }),
  },
});
