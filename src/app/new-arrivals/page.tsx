import type { Metadata } from "next";
import Link from "next/link";

import { ProductCard } from "@/components/product-card";
import { getNewArrivals } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "New arrivals | Atelier Store",
  description: "The latest bags, shoes and clothing at Atelier Store.",
};

export default async function NewArrivalsPage() {
  const products = await getNewArrivals();

  return (
    <main id="main" className="flex-1">
      <div className="container-page pt-stack pb-section">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-2 text-caption text-muted">
            <li>
              <Link href="/" className="link-nav">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-sm">
              New arrivals
            </li>
          </ol>
        </nav>

        <h1 className="mt-2 text-display">New arrivals</h1>
        <p className="mt-4 max-w-reading text-muted">
          The latest bags, shoes and clothing, newest first.
        </p>

        <section aria-labelledby="products-title" className="mt-stack">
          <h2 id="products-title" className="sr-only">
            Latest products
          </h2>
          {products.length > 0 ? (
            <div className="product-grid md:grid-cols-2 lg:grid-cols-4">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  sizes="(min-width: 64rem) 25vw, 50vw"
                  loading={index < 4 ? "eager" : "lazy"}
                />
              ))}
            </div>
          ) : (
            <p>There are no products to show yet.</p>
          )}
        </section>
      </div>
    </main>
  );
}
