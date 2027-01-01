/**
 * Placeholder for the product page. It is the part Next.js prefetches once and reuses for
 * every product link, so keep its layout in step with src/app/products/[id]/page.tsx.
 */
export function ProductSkeleton() {
  return (
    <div className="split lg:container-page lg:pt-stack">
      <p role="status" className="sr-only">
        Loading product
      </p>
      <div
        aria-hidden="true"
        className="max-lg:rail max-lg:[--rail-item:min(88vw,36rem)] lg:grid lg:gap-0.5"
      >
        <div className="media-frame aspect-portrait" />
        <div className="media-frame aspect-portrait lg:aspect-square" />
      </div>
      <div aria-hidden="true" className="px-gutter lg:pr-0 lg:pl-stack">
        <div className="flex h-11 items-center">
          <div className="h-3 w-24 bg-surface" />
        </div>
        <div className="mt-2 h-9 w-3/5 bg-surface" />
        <div className="mt-3 h-4 w-2/5 bg-surface" />
        <div className="mt-5 h-5 w-20 bg-surface" />
        <div className="mt-stack h-12 w-full bg-surface" />
        <div className="mt-stack h-[6.5rem] border-y" />
        <div className="mt-stack h-12 w-full bg-surface" />
      </div>
    </div>
  );
}
