# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

The bundled Next.js docs are under `node_modules/next/dist/docs/app/` (for example `getting-started/`, `guides/`, `api-reference/`).

## Workflow

After every development task, review and verify the result.

## Commands

```bash
npm run dev
npm run build          # needs all variables from .env.example to be set
npm run lint           # one file: npx eslint src/lib/auth.ts
npm run typecheck      # runs `next typegen` first, which generates global types such as LayoutProps
npm run db:generate    # SQL migrations from src/db/schema.ts into ./drizzle
npm run db:migrate
npm run db:seed        # starting catalogue from src/db/seed-data.ts; never changes existing rows
npm run db:studio
npm run orders:reconcile   # settles orders whose Stripe webhook never arrived
npm run auth:set-role -- person@example.com admin --allow-unverified   # or customer
```

No test runner is configured.

Setup: put the development values in `.env.local`, using the names in `.env.example`, then run `db:migrate` and `db:seed`. `npm run build` needs a reachable database with at least one product, because product pages are prerendered. `.env.local` overrides `.env`, but keep a `.env` file, even an empty one: `db:seed`, `auth:set-role` and `orders:reconcile` fail without it. Use Node.js 22.13 or later. ESLint is held at v9 because v10 does not support the Node 20.15 the project was created on.

## Architecture

Atelier Store is an eCommerce app at an early stage: a homepage, a new arrivals page and product pages that read products, categories and stock per size from Postgres (placeholder data with Unsplash photos), plus a cart at `/cart`, checkout on Stripe's hosted page, orders at `/account/orders`, and email and password accounts with a protected `/account` and an admin-only `/admin`. Product pages are at `/products/[id]` and the newest products are at `/new-arrivals`; product types, price formatting and stock rules are in `src/lib/product.ts`. There are no collection pages yet, so category links point to homepage sections.

The homepage has one hand-designed section per category, so a new category also needs a section in `src/app/page.tsx`.

Pages under `/account` share `src/app/account/layout.tsx`. Add new sections to `src/components/account-nav.tsx`.

The design system (tokens, buttons, layout utilities) is documented in comments in `src/app/globals.css`; use those utilities before adding new styles.

The server-side chain is:

```
src/app/api/auth/[...all]/route.ts -> src/lib/auth.ts -> src/db/index.ts -> Neon
```

- `src/lib/auth.ts` and `src/db/index.ts` read their settings from `src/lib/env.ts`, which throws at import time if a variable is missing. Importing any of them therefore requires a complete environment, including during `next build`. Add new required server variables there and to `.env.example`.
- These three modules are server-only, but nothing enforces it. The `server-only` package was left out deliberately because it breaks the Better Auth CLI, which imports `src/lib/auth.ts`. Client components use `src/lib/auth-client.ts` instead.
- `src/db/index.ts` passes everything exported from `src/db/schema.ts` to Drizzle, and the Better Auth adapter finds its tables through that same client. The auth tables are in `src/db/auth-schema.ts`, re-exported from `schema.ts`, with plural names (`usePlural`). `drizzle.config.ts` reads the same file for migrations.
- After changing Better Auth options or plugins, compare `auth-schema.ts` with the output of `npx auth generate --output <temporary file>`, then run `db:generate` and `db:migrate`. `/api/auth/*` returns a 500 (`SCHEMA_MISMATCH`) if they differ.

In pages with `params` or `searchParams`, pass the promise to a child inside `<Suspense>` rather than awaiting it in the page component, even when `generateStaticParams` is used. Otherwise `next dev` reports "encountered URL data during prerendering or a navigation". `next build` does not report it, so check new routes in `next dev` too.

The router keeps visited pages in the document, hidden, with their component state, and runs their effects again when the visitor returns. Clear messages that would be out of date by then, and do not write shared data, such as cookies, from values a page rendered earlier.

`next.config.ts` enables Cache Components, so data fetching is dynamic unless marked with `use cache`, and the `dynamic` and `runtime` route segment exports are not supported.

Tailwind CSS 4 runs through the `@tailwindcss/turbopack` loader in `next.config.ts`, not PostCSS. There is no `tailwind.config`; theme tokens are in `@theme` in `src/app/globals.css`.

## Authentication conventions

- **Checks:** every protected page, Server Action, route handler and private query must call `requireUser()` or `requireAdmin()` from `src/lib/session.ts` itself. A layout check is not enough, because layouts do not run again on client navigation. `src/proxy.ts` only looks for a session cookie and is not access control.
- **Pages:** call them in a child inside `<Suspense>`. The shell is sent first, so a refused page has status 200, without the private content.
- **Reading the session:** use `getSession()`, not `auth.api.getSession()`. It waits for `connection()`, because Better Auth logs errors when a link prefetch cancels its query. Never read the session in the root layout or header: product pages set `ensureStatic = "navigation"`, which rejects it.
- **Sessions:** stored in Postgres without a cookie cache, so sign-out and role changes apply on the next request. They end 30 days after sign-in and are not extended, because Server Components cannot update the cookie.
- **Roles:** `users.role` is `customer` or `admin`. It is a plain column instead of Better Auth's `admin` plugin, which adds ban, impersonation and password endpoints we do not need. Keep `input: false` on it, or anyone could sign up as an admin. Change it only with `npm run auth:set-role`; unverified accounts need `--allow-unverified` to become admin, so confirm who owns the account first.
- **CSRF:** Better Auth checks the origin of `/api/auth/*` requests; never disable that. Never change data in a GET handler. Prefer Server Actions, and check `Origin` in any other handler that changes data using the session cookie.
- **Sign-in and sign-out:** go through `authClient` and end with a full page load, because the router keeps visited pages in the document. Keep the `pageshow` handlers, which cover pages the browser restores on Back.
- **Error messages:** never show Better Auth's own messages, which can contain database details. Map known codes in `src/components/auth-form.tsx`.
- **Known issue, fix before launch:** sign-up saves the user and then the password in separate requests, because `neon-http` has no interactive transactions. If the second one fails, that email can neither sign in nor sign up again.
- **Local testing:** `BETTER_AUTH_URL` must match the port in use, or sign-in fails with "Invalid origin".

## Cart conventions

- **Storage:** the `cart` cookie holds product id, size and quantity, never prices. Treat it as untrusted. A cookie was chosen over a table so that guests have carts without a merge at sign-in. The cost is that carts do not follow a customer to another device. Syncing them would need a cart table per user.
- **Sign-in and sign-out:** a guest cart is kept at sign-in. Sign-out must delete the cart, or the next person on that browser sees it. The `after` hook in `src/lib/auth.ts` does this.
- **Writing:** only the server writes the cookies, through `saveLines()` in `src/lib/cart.ts`. It sets `cart` and `cart-count` together, so that they expire together. Do not save the cart just to refresh the page, because that can overwrite a change another tab is making; `syncCart()` shows how.
- **Prices and stock:** read them from the database every time, not from the cached catalogue. Refuse quantities above the stock, and limit what is shown if the stock dropped later.
- **Quantity changes:** send the new total and the quantity the page was showing. The change is refused if the cart has changed since, for example in another tab.
- **Access:** the cart actions are public on purpose, because guests have carts. They must only touch the caller's own cookies.
- **Header count:** the header and product pages are static, so the browser reads the number of units from `cart-count`. It is only for display.
- **Client code:** call the cart actions through `useCartAction()`. Without it, a failed request replaces the page with an error screen, and old messages are still there when the visitor comes back.
- **Wording:** call it "Cart", not "Bag", because "Bags" is a category.
- **Checkout:** the cart does not reserve stock. Checkout does, see below.

## Checkout conventions

- **Decisions:** only signed-in customers can check out, because every order belongs to a user. Payment is on Stripe's hosted page. Shipping is free and within Australia only. Listed prices include GST, and Stripe Tax is off. Products are not copied to Stripe; `price_data` is sent with each checkout.
- **Payment status:** only `settleOrder()` in `src/lib/orders.ts` may mark an order paid, and it always asks Stripe for the session's current state. The webhook, order page, cart and `orders:reconcile` all use it. Reaching the success page proves nothing.
- **Amounts:** prices and totals come from the database. The form's `cartVersion` is only compared, to refuse a cart that has changed. Anything that changes the amount at Stripe, such as shipping, tax or discounts, must also be in `orders.total`, or paid orders will be refused as a mismatch.
- **Stock:** `reserveOrder()` takes the units when checkout starts, in one `db.batch`, so that nobody pays for something that is gone. An order that ends unpaid must go through `cancelOrder()`, which returns them exactly once. An abandoned checkout holds stock for 31 minutes, because Stripe's minimum is 30.
- **Session id first:** save `stripe_session_id` before giving anyone the payment address, so that every payment belongs to a known order.
- **Returning to the cart:** the `checkout-order` cookie names the order this browser is paying for. Opening `/cart` with it ends the checkout and returns the stock. It also makes sure that a paid order empties the cart only once.
- **Going to Stripe:** `startCheckout()` returns the address instead of calling `redirect()`, which `useCartAction()` could report as a failed request.
- **Delayed payments:** a Checkout Session looks the same while such a payment is processing and after it failed, so check its payment intent. Bank debits are excluded, because they would hold stock for days.
- **Webhook:** `/api/stripe/webhook` verifies the signature and uses the event only to find the session, so repeated and late events are harmless. Locally, run `stripe listen --forward-to localhost:3000/api/stripe/webhook` and put the secret it prints in `.env.local`.
- **Before launch:** schedule `orders:reconcile`, and add email verification and rate limits, because fake accounts could reserve all the stock.
- **Not built yet:** refunds made in Stripe do not change the order or the stock, and there is no admin order list.

## Database conventions

- **Source of truth:** products, categories and stock live in Postgres. `src/db/seed-data.ts` is only starting data; never import it into the storefront. Photos that belong to the page design stay in `src/lib/editorial.ts`.
- **Reads:** the storefront reads the catalogue only through `src/lib/catalogue.ts`, which loads it in one query cached with `cacheLife("minutes")`. Keep these reads cached: product pages set `ensureStatic = "navigation"`, which rejects uncached database calls. Split the query if the catalogue reaches hundreds of products.
- **Stock:** `product_stock` has one row per product and size, and items without sizing use a single `One size` row. This is deliberately not a variant system: no SKUs, options or per-size prices. "Low stock" and "Sold out" are calculated in `src/lib/product.ts`, never stored.
- **Stale stock:** cached stock can be a few minutes old. Anything that sells stock must query the database directly.
- **Ids:** product and category ids are readable slugs used in URLs, so changing one breaks links.
- **Order:** display order comes from the `position` columns. Always sort by them, including for sizes. The exception is `/new-arrivals`, which sorts by `products.created_at`, newest first.
- **Prices:** whole Australian dollars, stored as integers.
- **Integrity:** enforce rules in the schema. Price and quantity have `>= 0` checks, a category with products cannot be deleted, and deleting a product deletes its stock.
- **Orders:** `orders` belongs to a user, and `order_items` copies the name, photo and price at purchase, so never read those from `products` for a past order. `payment_status` is `pending`, `processing`, `paid` or `cancelled`. The schema allows one pending order per customer, and a paid order needs a Stripe session id and `paid_at`.
- **Migrations:** edit `src/db/schema.ts`, run `db:generate -- --name <name>`, review the SQL, then run `db:migrate`. It runs against `DATABASE_URL` from `.env.local`, or `.env` if it is not set there, so use a development database or Neon branch. The `db:*` scripts load `.env.local` explicitly because drizzle-kit reads `.env` first. Deploy in this order: migrate, seed, build.
- **Seeding:** `db:seed` must stay safe to rerun. It uses `onConflictDoNothing` so it never overwrites edited prices or stock. Give every seed product a fixed `createdAt`, so a product that is seeded again does not count as new.
- **Transactions:** the `neon-http` driver does not support `db.transaction`. Use `db.batch`, or switch to the `neon-serverless` WebSocket driver if interactive transactions are needed.
