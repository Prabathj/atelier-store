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
```

No test runner is configured.

Setup: copy `.env.example` to `.env`, fill it in, then run `db:migrate` and `db:seed`. `npm run build` needs a reachable database with at least one product, because product pages are prerendered. Use Node.js 22.13 or later. ESLint is held at v9 because v10 does not support the Node 20.15 the project was created on.

## Architecture

Atelier Store is an eCommerce app at an early stage: a homepage, a new arrivals page and product pages that read products, categories and stock per size from Postgres (placeholder data with Unsplash photos), plus a wired auth/database chain. Product pages are at `/products/[id]` and the newest products are at `/new-arrivals`; product types, price formatting and stock rules are in `src/lib/product.ts`. There are no collection or cart pages, auth tables or sign-in methods yet, so category links point to homepage sections and product pages have no add-to-bag button.

The homepage has one hand-designed section per category, so a new category also needs a section in `src/app/page.tsx`.

The design system (tokens, buttons, layout utilities) is documented in comments in `src/app/globals.css`; use those utilities before adding new styles.

The server-side chain is:

```
src/app/api/auth/[...all]/route.ts -> src/lib/auth.ts -> src/db/index.ts -> Neon
```

- `src/lib/auth.ts` and `src/db/index.ts` read their settings from `src/lib/env.ts`, which throws at import time if a variable is missing. Importing any of them therefore requires a complete environment, including during `next build`. Add new required server variables there and to `.env.example`.
- These three modules are server-only, but nothing enforces it. The `server-only` package was left out deliberately because it breaks the Better Auth CLI, which imports `src/lib/auth.ts`. Client components use `src/lib/auth-client.ts` instead.
- `src/db/index.ts` passes everything exported from `src/db/schema.ts` to Drizzle, and the Better Auth adapter finds its tables through that same client. Auth tables must be exported from `schema.ts`. `drizzle.config.ts` reads the same file for migrations.
- `/api/auth/*` returns a 500 (`SCHEMA_MISMATCH`) until those tables exist. Generate them with `npx auth generate`, export them from `schema.ts`, then run `db:generate` and `db:migrate`.

In pages with `params` or `searchParams`, pass the promise to a child inside `<Suspense>` rather than awaiting it in the page component, even when `generateStaticParams` is used. Otherwise `next dev` reports "encountered URL data during prerendering or a navigation". `next build` does not report it, so check new routes in `next dev` too.

`next.config.ts` enables Cache Components, so data fetching is dynamic unless marked with `use cache`, and the `dynamic` and `runtime` route segment exports are not supported.

Tailwind CSS 4 runs through the `@tailwindcss/turbopack` loader in `next.config.ts`, not PostCSS. There is no `tailwind.config`; theme tokens are in `@theme` in `src/app/globals.css`.

## Database conventions

- **Source of truth:** products, categories and stock live in Postgres. `src/db/seed-data.ts` is only starting data; never import it into the storefront. Photos that belong to the page design stay in `src/lib/editorial.ts`.
- **Reads:** the storefront reads the catalogue only through `src/lib/catalogue.ts`, which loads it in one query cached with `cacheLife("minutes")`. Keep these reads cached: product pages set `ensureStatic = "navigation"`, which rejects uncached database calls. Split the query if the catalogue reaches hundreds of products.
- **Stock:** `product_stock` has one row per product and size, and items without sizing use a single `One size` row. This is deliberately not a variant system: no SKUs, options or per-size prices. "Low stock" and "Sold out" are calculated in `src/lib/product.ts`, never stored.
- **Stale stock:** cached stock can be a few minutes old. Anything that sells stock must query the database directly.
- **Ids:** product and category ids are readable slugs used in URLs, so changing one breaks links.
- **Order:** display order comes from the `position` columns. Always sort by them, including for sizes. The exception is `/new-arrivals`, which sorts by `products.created_at`, newest first.
- **Prices:** whole Australian dollars, stored as integers.
- **Integrity:** enforce rules in the schema. Price and quantity have `>= 0` checks, a category with products cannot be deleted, and deleting a product deletes its stock.
- **Migrations:** edit `src/db/schema.ts`, run `db:generate -- --name <name>`, review the SQL, then run `db:migrate`. It runs against `DATABASE_URL` from `.env.local`, or `.env` if it is not set there, so use a development database or Neon branch. The `db:*` scripts load `.env.local` explicitly because drizzle-kit reads `.env` first. Deploy in this order: migrate, seed, build.
- **Seeding:** `db:seed` must stay safe to rerun. It uses `onConflictDoNothing` so it never overwrites edited prices or stock. Give every seed product a fixed `createdAt`, so a product that is seeded again does not count as new.
- **Transactions:** the `neon-http` driver does not support `db.transaction`. Use `db.batch`, or switch to the `neon-serverless` WebSocket driver if interactive transactions are needed.
