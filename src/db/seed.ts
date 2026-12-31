// Adds the starting catalogue. Existing rows are left alone, so edited prices and stock survive a rerun.

import { db } from "@/db";
import { categories, products, productStock } from "@/db/schema";
import * as data from "@/db/seed-data";

const categoryRows = data.collections.map(({ id, name, image, alt }, position) => ({
  id,
  name,
  imageUrl: image,
  imageAlt: alt,
  position,
}));

// Positions only have to be in order, so numbering the whole list also orders each category.
const productRows = data.products.map((product, position) => ({
  id: product.id,
  categoryId: product.category,
  name: product.name,
  detail: product.detail,
  description: product.description,
  price: product.price,
  imageUrl: product.image,
  imageAlt: product.alt,
  closeUpUrl: product.closeUp,
  createdAt: product.createdAt,
  position,
}));

const stockRows = data.products.flatMap((product) =>
  product.sizes.map(({ label, quantity }, position) => ({
    productId: product.id,
    size: label,
    quantity,
    position,
  })),
);

async function seed() {
  // A batch runs as one transaction, in this order.
  const [addedCategories, addedProducts, addedStock] = await db.batch([
    db.insert(categories).values(categoryRows).onConflictDoNothing(),
    db.insert(products).values(productRows).onConflictDoNothing(),
    db.insert(productStock).values(stockRows).onConflictDoNothing(),
  ]);

  console.log(
    `Added ${addedCategories.rowCount} categories, ${addedProducts.rowCount} products and ${addedStock.rowCount} stock rows.`,
  );
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
