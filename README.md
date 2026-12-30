# Atelier Store

Next.js (App Router), TypeScript, Tailwind CSS, Better Auth, Drizzle ORM and Neon Postgres.

## Setup

Use Node.js 22.13 or later.

```bash
npm install
cp .env.example .env   # then fill in the values
npm run db:migrate     # create the tables
npm run db:seed        # add the starting catalogue
npm run dev
```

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
| `src/db/index.ts` | Drizzle client (Neon HTTP driver) |
| `src/db/schema.ts` | Drizzle tables: categories, products and stock per size |
| `src/db/seed.ts`, `seed-data.ts` | Starting catalogue |
| `drizzle/` | Generated SQL migrations |
| `src/lib/auth.ts` | Better Auth server config |
| `src/lib/auth-client.ts` | Better Auth React client |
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

## Not set up yet

`/api/auth/*` returns a 500 (`SCHEMA_MISMATCH`) until the Better Auth tables exist. Run `npx auth generate` to
create their Drizzle schema, export it from `src/db/schema.ts`, then run `db:generate` and `db:migrate`.
