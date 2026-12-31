// Server-only: reads products, categories and stock from the database.

import { asc } from "drizzle-orm";
import { cacheLife } from "next/cache";

import { db } from "@/db";
import { categories, products, productStock } from "@/db/schema";
import type { Collection, Product } from "./product";

/**
 * The whole catalogue in display order. One cached read suits a small catalogue and keeps stock
 * consistent across a page. Stock can be a few minutes old, so a checkout must not rely on it.
 */
async function getCatalogue() {
  "use cache";
  cacheLife("minutes");

  return db.query.categories.findMany({
    orderBy: asc(categories.position),
    with: {
      products: {
        orderBy: asc(products.position),
        with: { stock: { orderBy: asc(productStock.position) } },
      },
    },
  });
}

export async function getCollections(): Promise<Collection[]> {
  const catalogue = await getCatalogue();
  return catalogue.map(({ id, name, imageUrl, imageAlt }) => ({
    id,
    name,
    image: imageUrl,
    alt: imageAlt,
  }));
}

export async function getProducts(): Promise<Product[]> {
  const catalogue = await getCatalogue();
  return catalogue.flatMap((category) =>
    category.products.map((product) => ({
      id: product.id,
      category: category.id,
      categoryName: category.name,
      name: product.name,
      detail: product.detail,
      description: product.description,
      price: product.price,
      image: product.imageUrl,
      alt: product.imageAlt,
      closeUp: product.closeUpUrl,
      createdAt: product.createdAt,
      sizes: product.stock.map(({ size, quantity }) => ({ label: size, quantity })),
    })),
  );
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return (await getProducts()).find((product) => product.id === id);
}

/** Newest first. Products added at the same time stay in display order. */
export async function getNewArrivals(count = 8): Promise<Product[]> {
  return (await getProducts())
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, count);
}

/** Products from the same category first, then the rest of the catalogue. */
export async function getRelatedProducts(product: Product, count = 4): Promise<Product[]> {
  const others = (await getProducts()).filter(({ id }) => id !== product.id);
  return [
    ...others.filter(({ category }) => category === product.category),
    ...others.filter(({ category }) => category !== product.category),
  ].slice(0, count);
}
