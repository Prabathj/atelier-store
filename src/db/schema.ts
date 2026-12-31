import { relations, sql } from "drizzle-orm";
import { check, index, integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export * from "./auth-schema";

export const categories = pgTable("categories", {
  /** Readable slug. Matches the id of the product section on the homepage. */
  id: text().primaryKey(),
  name: text().notNull(),
  imageUrl: text("image_url").notNull(),
  imageAlt: text("image_alt").notNull(),
  position: integer().notNull(),
});

export const products = pgTable(
  "products",
  {
    /** Readable slug. Also the URL segment: /products/[id]. */
    id: text().primaryKey(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    name: text().notNull(),
    detail: text().notNull(),
    description: text().notNull(),
    /** Whole Australian dollars. */
    price: integer().notNull(),
    imageUrl: text("image_url").notNull(),
    imageAlt: text("image_alt").notNull(),
    closeUpUrl: text("close_up_url").notNull(),
    /** Order within the category. */
    position: integer().notNull(),
    /** When the product was added. New arrivals are sorted by this, newest first. */
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("products_category_id_idx").on(table.categoryId),
    check("products_price_check", sql`${table.price} >= 0`),
  ],
);

/** One row per size. Items without sizing have a single "One size" row. */
export const productStock = pgTable(
  "product_stock",
  {
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    size: text().notNull(),
    quantity: integer().notNull(),
    position: integer().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.productId, table.size] }),
    check("product_stock_quantity_check", sql`${table.quantity} >= 0`),
  ],
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  stock: many(productStock),
}));

export const productStockRelations = relations(productStock, ({ one }) => ({
  product: one(products, { fields: [productStock.productId], references: [products.id] }),
}));
