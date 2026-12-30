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

Atelier Store is an eCommerce app at an early stage: a homepage and product pages that read products, categories and stock per size from Postgres (placeholder data with Unsplash photos), plus a wired auth/database chain. Product pages are at `/products/[id]`; product types, price formatting and stock rules are in `src/lib/product.ts`. There are no collection or cart pages, auth tables or sign-in methods yet, so category links point to homepage sections and product pages have no add-to-bag button.

Pages, the header and the footer read the catalogue through `src/lib/catalogue.ts`, which loads it in one query cached with `cacheLife("minutes")`. Product pages set `ensureStatic = "navigation"`, which rejects uncached database calls. Cached stock can be a few minutes old, so anything that sells stock must query the database directly. The homepage has one hand-designed section per category, so a new category also needs a section in `src/app/page.tsx`.

The design system (tokens, buttons, layout utilities) is documented in comments in `src/app/globals.css`; use those utilities before adding new styles.

The server-side chain is:

```
src/app/api/auth/[...all]/route.ts -> src/lib/auth.ts -> src/db/index.ts -> Neon
```

- `src/lib/auth.ts` and `src/db/index.ts` read their settings from `src/lib/env.ts`, which throws at import time if a variable is missing. Importing any of them therefore requires a complete environment, including during `next build`. Add new required server variables there and to `.env.example`.
- These three modules are server-only, but nothing enforces it. The `server-only` package was left out deliberately because it breaks the Better Auth CLI, which imports `src/lib/auth.ts`. Client components use `src/lib/auth-client.ts` instead.
- `src/db/index.ts` passes everything exported from `src/db/schema.ts` to Drizzle, and the Better Auth adapter finds its tables through that same client. Auth tables must be exported from `schema.ts`. `drizzle.config.ts` reads the same file for migrations.
- `/api/auth/*` returns a 500 (`SCHEMA_MISMATCH`) until those tables exist. Generate them with `npx auth generate`, export them from `schema.ts`, then run `db:generate` and `db:migrate`.
- The database uses Drizzle's `neon-http` driver, which does not support interactive transactions (`db.transaction`). Use `db.batch`, or switch to the `neon-serverless` WebSocket driver if they are needed.

In pages with `params` or `searchParams`, pass the promise to a child inside `<Suspense>` rather than awaiting it in the page component, even when `generateStaticParams` is used. Otherwise `next dev` reports "encountered URL data during prerendering or a navigation". `next build` does not report it, so check new routes in `next dev` too.

`next.config.ts` enables Cache Components, so data fetching is dynamic unless marked with `use cache`, and the `dynamic` and `runtime` route segment exports are not supported.

Tailwind CSS 4 runs through the `@tailwindcss/turbopack` loader in `next.config.ts`, not PostCSS. There is no `tailwind.config`; theme tokens are in `@theme` in `src/app/globals.css`.
