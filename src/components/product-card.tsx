import Image from "next/image";
import Link from "next/link";

import { formatPrice, getProductStock, type Product } from "@/lib/product";

type ProductCardProps = {
  product: Product;
  /** Rendered image width at each breakpoint, as in the `sizes` attribute. */
  sizes: string;
  /** Use "eager" for cards visible when the page opens. */
  loading?: "eager" | "lazy";
};

export function ProductCard({ product, sizes, loading }: ProductCardProps) {
  const stock = getProductStock(product);

  return (
    <article className="group relative">
      <div className="media-frame aspect-portrait">
        <Image src={product.image} alt={product.alt} fill sizes={sizes} loading={loading} />
      </div>
      <div className="pt-3 pr-3">
        <h3 className="text-body font-medium">
          {/* The link covers the whole card. */}
          <Link
            href={`/products/${product.id}`}
            className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors after:absolute after:inset-0 group-hover:decoration-current focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ink"
          >
            {product.name}
          </Link>
        </h3>
        <p className="text-caption text-muted">{product.detail}</p>
        <p className="mt-1 text-caption">
          {formatPrice(product.price)}
          {stock.status !== "in-stock" && <span className="ml-3 text-muted">{stock.label}</span>}
        </p>
      </div>
    </article>
  );
}
