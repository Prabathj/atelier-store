import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { users } from "./auth-schema";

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

/**
 * `pending`: checkout has started and the stock is reserved. `processing`: a delayed payment is on
 * its way. `paid` and `cancelled` are final, and a cancelled order has returned its stock.
 */
export const paymentStatuses = ["pending", "processing", "paid", "cancelled"] as const;

/** As Stripe returns it. */
export type ShippingAddress = {
  line1: string | null;
  line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
};

export const orders = pgTable(
  "orders",
  {
    /** Random UUID. */
    id: text().primaryKey(),
    /** A customer with orders cannot be deleted, so that sales records are kept. */
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    paymentStatus: text("payment_status", { enum: paymentStatuses }).notNull().default("pending"),
    /** The account's email when the order was placed. */
    email: text().notNull(),
    /** Whole Australian dollars. */
    total: integer().notNull(),
    /** Empty until the Checkout Session has been created. */
    stripeSessionId: text("stripe_session_id").unique(),
    stripePaymentIntentId: text("stripe_payment_intent_id").unique(),
    /** Entered on Stripe's page, and saved once paid. */
    shippingName: text("shipping_name"),
    shippingAddress: jsonb("shipping_address").$type<ShippingAddress>(),
    /** When the checkout ends and the reserved stock can be returned. */
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
  },
  (table) => [
    index("orders_user_id_idx").on(table.userId),
    // One open checkout per customer, so that nobody reserves the same cart twice.
    uniqueIndex("orders_one_pending_per_user_idx")
      .on(table.userId)
      .where(sql`${table.paymentStatus} = 'pending'`),
    check(
      "orders_payment_status_check",
      sql`${table.paymentStatus} in ('pending', 'processing', 'paid', 'cancelled')`,
    ),
    check("orders_total_check", sql`${table.total} >= 0`),
    check(
      "orders_paid_at_check",
      sql`(${table.paymentStatus} = 'paid') = (${table.paidAt} is not null)`,
    ),
    // Only Stripe can confirm a payment, so a paid order always has a Checkout Session.
    check(
      "orders_paid_session_check",
      sql`${table.paymentStatus} <> 'paid' or ${table.stripeSessionId} is not null`,
    ),
  ],
);

/** What was bought, copied at the time of the order. Later catalogue changes do not affect it. */
export const orderItems = pgTable(
  "order_items",
  {
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    /** Not a foreign key on purpose, so that a product can be deleted without changing its orders. */
    productId: text("product_id").notNull(),
    size: text().notNull(),
    name: text().notNull(),
    imageUrl: text("image_url").notNull(),
    imageAlt: text("image_alt").notNull(),
    /** Whole Australian dollars, for one unit. */
    price: integer().notNull(),
    quantity: integer().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.orderId, table.productId, table.size] }),
    check("order_items_price_check", sql`${table.price} >= 0`),
    check("order_items_quantity_check", sql`${table.quantity} > 0`),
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

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));
