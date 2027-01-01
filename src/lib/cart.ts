// Server-only: the shopping cart. It lives in a cookie that holds product ids, sizes and quantities.
// Prices and stock are read from the database every time, never from the cookie or the catalogue
// cache. The cookie comes from the browser, so treat its contents as untrusted.

import { inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { db } from "@/db";
import { products } from "@/db/schema";
import { CART_COOKIE_NAME, COUNT_COOKIE_NAME } from "@/lib/cart-count";
import { env } from "@/lib/env";

export const cookieOptions = {
  sameSite: "lax",
  secure: env.BETTER_AUTH_URL.startsWith("https:"),
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
} as const;

/** Different items, not units. Keeps the cookie well under the browser limit of 4 KB. */
export const MAX_CART_LINES = 30;

/** What the cookie stores. An item is a product in one size. */
export type SavedLine = {
  productId: string;
  size: string;
  quantity: number;
};

export type CartLine = SavedLine & {
  /** Units that can be bought now: the saved quantity, limited to the stock. 0 when sold out. */
  quantity: number;
  savedQuantity: number;
  stock: number;
  name: string;
  detail: string;
  /** Whole Australian dollars, for one unit. */
  price: number;
  image: string;
  alt: string;
};

export type Cart = {
  lines: CartLine[];
  /** Whole Australian dollars. Leaves out units that are not in stock. */
  subtotal: number;
  /** Units, not lines. Leaves out units that are not in stock. */
  count: number;
};

export function isSameItem(a: Omit<SavedLine, "quantity">, b: Omit<SavedLine, "quantity">) {
  return a.productId === b.productId && a.size === b.size;
}

/**
 * What can be bought now, and for how much. Checkout compares it with what the page was showing,
 * so that nobody pays for something they have not seen.
 */
export function getCartVersion(lines: CartLine[]) {
  return JSON.stringify(
    lines
      .filter(({ quantity }) => quantity > 0)
      .map(({ productId, size, quantity, price }) => [productId, size, quantity, price]),
  );
}

/** Drops anything that is not a valid line, and merges repeated items. */
function parseLines(value: string | undefined): SavedLine[] {
  let data: unknown;
  try {
    data = JSON.parse(value ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const lines: SavedLine[] = [];
  for (const entry of data) {
    if (!Array.isArray(entry)) continue;
    const [productId, size, quantity] = entry;
    if (typeof productId !== "string" || typeof size !== "string") continue;
    if (!Number.isSafeInteger(quantity) || quantity < 1) continue;

    const line = { productId, size, quantity };
    const existing = lines.find((other) => isSameItem(other, line));
    if (existing) existing.quantity += quantity;
    else if (lines.length < MAX_CART_LINES) lines.push(line);
  }
  return lines;
}

export async function readSavedLines(): Promise<SavedLine[]> {
  return parseLines((await cookies()).get(CART_COOKIE_NAME)?.value);
}

/** Units that can be bought now. */
function countUnits(lines: CartLine[]) {
  return lines.reduce(
    (total, { savedQuantity, stock }) => total + Math.min(savedQuantity, stock),
    0,
  );
}

/** Whether the header's count matches the cart. */
export async function isCountCurrent(lines: CartLine[]) {
  const saved = (await cookies()).get(COUNT_COOKIE_NAME)?.value ?? "0";
  return saved === String(countUnits(lines));
}

/**
 * Saves each line's `savedQuantity`, and the count for the header. Only works in a Server Action,
 * which then also renders the current page again.
 */
export async function saveLines(lines: CartLine[]) {
  const value = JSON.stringify(
    lines.map(({ productId, size, savedQuantity }) => [productId, size, savedQuantity]),
  );

  const cookieStore = await cookies();
  cookieStore.set(CART_COOKIE_NAME, value, { ...cookieOptions, httpOnly: true });
  // Readable in the browser, because the header is on static pages.
  cookieStore.set(COUNT_COOKIE_NAME, String(countUnits(lines)), cookieOptions);
}

/** Adds current product details, price and stock. Leaves out items the store no longer lists. */
export async function loadLines(saved: SavedLine[]): Promise<CartLine[]> {
  if (saved.length === 0) return [];

  const rows = await db.query.products.findMany({
    where: inArray(products.id, [...new Set(saved.map(({ productId }) => productId))]),
    with: { stock: true },
  });

  return saved.flatMap((line) => {
    const product = rows.find(({ id }) => id === line.productId);
    const stock = product?.stock.find(({ size }) => size === line.size)?.quantity;
    if (!product || stock === undefined) return [];

    return {
      productId: line.productId,
      size: line.size,
      quantity: Math.min(line.quantity, stock),
      savedQuantity: line.quantity,
      stock,
      name: product.name,
      detail: product.detail,
      price: product.price,
      image: product.imageUrl,
      alt: product.imageAlt,
    };
  });
}

/** The visitor's cart with current prices. Pages that read it need a <Suspense> boundary. */
export async function getCart(): Promise<Cart> {
  // As in getSession(): a link prefetch stops here instead of cancelling the query.
  await connection();
  const lines = await loadLines(await readSavedLines());
  return {
    lines,
    subtotal: lines.reduce((total, { price, quantity }) => total + price * quantity, 0),
    count: countUnits(lines),
  };
}
