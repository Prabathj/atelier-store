import Image from "next/image";

import { ProductCard } from "@/components/product-card";
import { getCollections, getProducts } from "@/lib/catalogue";
import { editorial } from "@/lib/editorial";

const gridSizes = "(min-width: 64rem) 25vw, 50vw";

export default async function Home() {
  const [collections, products] = await Promise.all([getCollections(), getProducts()]);
  const bags = products.filter(({ category }) => category === "bags");
  const shoes = products.filter(({ category }) => category === "shoes");
  const clothing = products.filter(({ category }) => category === "clothing");

  return (
    <main id="main" className="flex-1">
      <section
        aria-labelledby="hero-title"
        className="media-frame media-scrim h-[calc(100svh-var(--spacing-bar))] min-h-[30rem]"
      >
        <Image
          src={editorial.hero.image}
          alt={editorial.hero.alt}
          fill
          sizes="100vw"
          preload
          fetchPriority="high"
          className="object-[70%_30%]"
        />
        <div className="tone-inverse absolute inset-x-0 bottom-0 z-10 bg-transparent">
          <div className="container-page pb-stack">
            <h1 id="hero-title" className="max-w-[14ch] text-display">
              Colour for the cold months
            </h1>
            <p className="mt-4 max-w-reading">
              Deep burgundy, warm tan and soft wool, chosen to be worn together.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#clothing" className="btn btn-primary">
                Shop clothing
              </a>
              <a href="#bags" className="btn btn-secondary">
                Shop bags
              </a>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="collections-title" className="pt-section">
        <h2 id="collections-title" className="container-page mb-stack text-title">
          The collections
        </h2>
        <ul className="grid gap-0.5 md:grid-cols-3">
          {collections.map(({ id, name, image, alt }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="group media-frame media-scrim block aspect-square -outline-offset-4 focus-visible:outline-white md:aspect-portrait"
              >
                <Image
                  src={image}
                  alt={alt}
                  fill
                  sizes="(min-width: 48rem) 34vw, 100vw"
                  className="transition-transform duration-700 group-hover:scale-103"
                />
                <span className="absolute bottom-0 left-0 z-10 p-gutter text-title text-white underline decoration-transparent decoration-1 underline-offset-8 transition-colors group-hover:decoration-current">
                  {name}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="bags" aria-labelledby="bags-title" className="container-page py-section">
        <h2 id="bags-title" className="mb-stack text-title">
          Bags
        </h2>
        <div className="product-grid md:grid-cols-2 lg:grid-cols-4">
          {bags.map((product) => (
            <ProductCard key={product.id} product={product} sizes={gridSizes} />
          ))}
        </div>
      </section>

      <section
        id="approach"
        aria-labelledby="approach-title"
        className="tone-inverse grid lg:grid-cols-2"
      >
        <div className="media-frame aspect-square lg:aspect-auto lg:min-h-[44rem]">
          <Image
            src={editorial.approach.image}
            alt={editorial.approach.alt}
            fill
            sizes="(min-width: 64rem) 50vw, 100vw"
          />
        </div>
        <div className="flex flex-col justify-center px-gutter py-section lg:px-section">
          <h2 id="approach-title" className="max-w-[16ch] text-wrap text-display">
            Fewer pieces, worn more often
          </h2>
          <p className="mt-stack max-w-reading text-muted">
            Every piece has to work with at least three others. That means a narrow palette,
            natural texture and shapes that layer without fuss.
          </p>
          <p className="mt-stack">
            <a href="#clothing" className="link">
              See the clothing
            </a>
          </p>
        </div>
      </section>

      <section id="shoes" aria-labelledby="shoes-title" className="py-section">
        <h2 id="shoes-title" className="container-page mb-stack text-title">
          Shoes
        </h2>
        <div
          role="region"
          aria-label="Shoes, scrollable"
          tabIndex={0}
          className="rail px-gutter -outline-offset-2 [--rail-item:min(70vw,24rem)]"
        >
          {shoes.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              sizes="(min-width: 35rem) 24rem, 70vw"
            />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="leather-title"
        className="media-frame media-scrim h-[85svh] min-h-[30rem]"
      >
        <Image
          src={editorial.leather.image}
          alt={editorial.leather.alt}
          fill
          sizes="100vw"
          className="object-[50%_25%]"
        />
        <div className="tone-inverse absolute inset-x-0 bottom-0 z-10 bg-transparent">
          <div className="container-page pb-stack">
            <h2 id="leather-title" className="text-display">
              The leather jacket
            </h2>
            <p className="mt-4 max-w-reading">Over a shirt and tie, or over nothing much at all.</p>
            <a href="#clothing" className="btn btn-primary mt-6">
              Shop jackets
            </a>
          </div>
        </div>
      </section>

      <section id="clothing" aria-labelledby="clothing-title" className="container-page py-section">
        <h2 id="clothing-title" className="mb-stack text-title">
          Clothing
        </h2>
        <div className="product-grid md:grid-cols-2 lg:grid-cols-4">
          {clothing.map((product) => (
            <ProductCard key={product.id} product={product} sizes={gridSizes} />
          ))}
        </div>
      </section>
    </main>
  );
}
