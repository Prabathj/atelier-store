import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductCard } from "@/components/product-card";
import { ProductSkeleton } from "@/components/product-skeleton";
import { getProduct, getProducts, getRelatedProducts } from "@/lib/catalogue";
import { formatPrice, getProductStock, getStock } from "@/lib/product";

// Finish rendering before responding, so unknown products return a real 404 status.
export const ensureStatic = "navigation";

const gallerySizes =
  "(min-width: 100rem) 57rem, (min-width: 64rem) 58vw, (min-width: 41rem) 36rem, 88vw";

// The build fails if this is empty, so the database must be seeded first.
export async function generateStaticParams() {
  return (await getProducts()).map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[id]">): Promise<Metadata> {
  const product = await getProduct((await params).id);
  if (!product) return { title: "Product not found | Atelier Store" };

  return {
    title: `${product.name} | Atelier Store`,
    description: product.description,
  };
}

// Do not await `params` here: everything outside <Suspense> is prefetched once and shared by
// every product link, so it cannot depend on a single URL.
export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  return (
    <main id="main" className="flex-1">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </main>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/products/[id]">, "params">) {
  const product = await getProduct((await params).id);
  if (!product) notFound();

  const stock = getProductStock(product);
  const relatedProducts = await getRelatedProducts(product);
  const hasSizes = product.sizes.length > 1;

  return (
    <>
      <div className="split lg:container-page lg:pt-stack">
        {/* Swipeable below lg, so the details stay close to the top. Stacked from lg. */}
        <div
          role="region"
          aria-label="Product images"
          tabIndex={0}
          className="-outline-offset-2 max-lg:rail max-lg:[--rail-item:min(88vw,36rem)] lg:grid lg:gap-0.5"
        >
          <div className="media-frame aspect-portrait">
            <Image
              src={product.image}
              alt={product.alt}
              fill
              sizes={gallerySizes}
              preload
              fetchPriority="high"
            />
          </div>
          <div className="media-frame aspect-portrait lg:aspect-square">
            <Image
              src={product.closeUp}
              alt={`Close-up of the ${product.name}`}
              fill
              sizes={gallerySizes}
            />
          </div>
        </div>

        <div className="px-gutter lg:pr-0 lg:pl-stack">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 text-caption text-muted">
              <li>
                <Link href="/" className="link-nav">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/#${product.category}`} className="link-nav">
                  {product.categoryName}
                </Link>
              </li>
            </ol>
          </nav>

          <h1 className="mt-2 text-title">{product.name}</h1>
          <p className="mt-1 text-muted">{product.detail}</p>
          <p className="mt-4 text-heading">{formatPrice(product.price)}</p>
          <p className="mt-stack max-w-reading">{product.description}</p>

          <dl className="mt-stack border-t">
            <div className="flex justify-between gap-4 border-b py-3">
              <dt className="text-muted">Category</dt>
              <dd>{product.categoryName}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b py-3">
              <dt className="text-muted">Availability</dt>
              <dd className={stock.status === "in-stock" ? undefined : "font-medium"}>
                {stock.label}
              </dd>
            </div>
            {product.sizes.length === 1 && (
              <div className="flex justify-between gap-4 border-b py-3">
                <dt className="text-muted">Size</dt>
                <dd>{product.sizes[0].label}</dd>
              </div>
            )}
          </dl>

          {hasSizes && (
            <section aria-labelledby="sizes-title" className="mt-stack">
              <h2 id="sizes-title" className="text-heading">
                Sizes
              </h2>
              <ul className="mt-3 border-t">
                {product.sizes.map(({ label, quantity }) => {
                  const size = getStock(quantity);
                  const soldOut = size.status === "sold-out";
                  return (
                    <li
                      key={label}
                      className={`flex justify-between gap-4 border-b py-3 ${soldOut ? "text-muted" : ""}`}
                    >
                      <span className={soldOut ? "line-through" : undefined}>{label}</span>
                      <span className={size.status === "low-stock" ? "font-medium" : undefined}>
                        {size.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </div>

      <section aria-labelledby="related-title" className="container-page py-section">
        <h2 id="related-title" className="mb-stack text-title">
          You may also like
        </h2>
        <div className="product-grid md:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((related) => (
            <ProductCard
              key={related.id}
              product={related}
              sizes="(min-width: 64rem) 25vw, 50vw"
            />
          ))}
        </div>
      </section>
    </>
  );
}
