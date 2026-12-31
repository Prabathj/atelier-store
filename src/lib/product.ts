export type ProductSize = {
  label: string;
  quantity: number;
};

export type Product = {
  /** Also the URL segment: /products/[id]. */
  id: string;
  /** Category id, e.g. "bags". */
  category: string;
  categoryName: string;
  name: string;
  detail: string;
  description: string;
  /** Whole Australian dollars. */
  price: number;
  image: string;
  alt: string;
  closeUp: string;
  createdAt: Date;
  /** In display order. Items without sizing have a single "One size" entry. */
  sizes: ProductSize[];
};

export type Collection = {
  /** Matches the id of the product section on the homepage. */
  id: string;
  name: string;
  image: string;
  alt: string;
};

const LOW_STOCK_LIMIT = 3;

export type Stock = {
  status: "in-stock" | "low-stock" | "sold-out";
  label: string;
};

export function getStock(quantity: number): Stock {
  if (quantity <= 0) return { status: "sold-out", label: "Sold out" };
  if (quantity <= LOW_STOCK_LIMIT) return { status: "low-stock", label: `Only ${quantity} left` };
  return { status: "in-stock", label: "In stock" };
}

export function getProductStock(product: Product): Stock {
  return getStock(product.sizes.reduce((total, size) => total + size.quantity, 0));
}

const priceFormat = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  maximumFractionDigits: 0,
});

export function formatPrice(price: number): string {
  return priceFormat.format(price);
}
