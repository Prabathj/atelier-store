# Atelier Store

Next.js (App Router), TypeScript, Tailwind CSS, Better Auth, Drizzle ORM, Neon Postgres and Stripe.

## Setup

Use Node.js 22.13 or later.

```bash
npm install
cp .env.example .env   # then fill in the values
npm run db:migrate     # create the tables
npm run db:seed        # add the starting catalogue
npm run dev
```

`STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are also needed. Put them in `.env.local`, see [Payments](#payments).

All variables in `.env.example` are required, including for `npm run build`. The build also reads products from
the database, so migrate and seed it first.

## Structure

| Path | Purpose |
| --- | --- |
| `src/app/` | Routes and layouts |
| `src/app/globals.css` | Design system: tokens and utilities |
| `src/components/` | Shared UI components |
| `src/lib/catalogue.ts` | Cached database reads for products, categories and stock |
| `src/lib/editorial.ts` | Photos used in the page design |
| `src/lib/product.ts` | Product types, price formatting and stock rules |
| `src/app/api/auth/[...all]/route.ts` | Better Auth handler |
| `src/app/api/stripe/webhook/route.ts` | Receives payment events from Stripe |
| `src/lib/orders.ts` | Orders: reserving stock, payment pages and payment status |
| `src/proxy.ts` | Sends visitors without a session cookie to the sign-in page |
| `src/db/index.ts` | Drizzle client (Neon HTTP driver) |
| `src/db/schema.ts` | Drizzle tables: categories, products, stock per size and orders |
| `src/db/auth-schema.ts` | Drizzle tables for Better Auth, including the user role |
| `src/db/seed.ts`, `seed-data.ts` | Starting catalogue |
| `src/db/set-role.ts` | Script that changes a user's role |
| `drizzle/` | Generated SQL migrations |
| `src/lib/auth.ts` | Better Auth server config |
| `src/lib/auth-client.ts` | Better Auth React client |
| `src/lib/session.ts` | Server-side access checks: `requireUser()` and `requireAdmin()` |
| `src/lib/env.ts` | Required environment variables |
| `drizzle.config.ts` | Drizzle Kit config |

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run lint` / `typecheck` | Static checks |
| `npm run db:generate` | Generate SQL migrations from the schema |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Add the starting catalogue. Existing rows are not changed |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run orders:reconcile` | Settle orders whose Stripe webhook never arrived |
| `npm run auth:set-role -- <email> <role>` | Make a user an `admin` or a `customer` |

## Payments

Customers pay on Stripe's hosted page. To try it locally, use a Stripe sandbox:

1. Create a restricted key with write access to Checkout Sessions and read access to PaymentIntents, and save it as
   `STRIPE_SECRET_KEY` in `.env.local`. Values there override `.env`.
2. Install the Stripe CLI, run `stripe login`, then `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
   Save the secret it prints as `STRIPE_WEBHOOK_SECRET` in `.env.local`.
3. Pay with card `4242 4242 4242 4242`, any future date and any CVC.

Before launch:

- Create a webhook endpoint for `/api/stripe/webhook` with the events `checkout.session.completed`,
  `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `checkout.session.expired`.
- Run `npm run orders:reconcile` on a schedule, for example every 15 minutes.
- Add email verification and rate limits. Checkout reserves stock, so fake accounts could make items look sold out.

## Accounts

Customers sign up and sign in with an email and password, and stay signed in for 30 days. `/account` needs a
signed-in user and `/admin` needs the `admin` role. To create the first admin, sign up in the store, then run
`npm run auth:set-role -- <email> admin --allow-unverified`. The flag is needed because emails are not verified yet,
so first make sure the account belongs to that person.

Before launch:

- Set `BETTER_AUTH_SECRET` to at least 32 random characters and `BETTER_AUTH_URL` to the public HTTPS address.
- Add email verification and password reset. Until then, emails are unproven and a forgotten password needs manual help.
- Sign-in rate limits are kept in memory per server. Store them in the database if the store runs on several
  instances or serverless, and check that the host sends a trusted client IP header.
