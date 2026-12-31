import Link from "next/link";

import { getCollections } from "@/lib/catalogue";

export async function SiteFooter() {
  const collections = await getCollections();

  return (
    <footer className="tone-inverse">
      <div className="container-page flex flex-col gap-stack py-section md:flex-row md:items-end md:justify-between">
        <p className="text-title">Atelier Store</p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <Link href="/new-arrivals" className="link-nav">
                New arrivals
              </Link>
            </li>
            {collections.map(({ id, name }) => (
              <li key={id}>
                <Link href={`/#${id}`} className="link-nav">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="container-page border-t py-6">
        <p className="text-caption text-muted">
          Sample products and prices. Photography from{" "}
          <a href="https://unsplash.com" className="link">
            Unsplash
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
