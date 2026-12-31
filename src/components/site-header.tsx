import Link from "next/link";
import { Suspense } from "react";

import { getCollections } from "@/lib/catalogue";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

const newArrivalsLink = { href: "/new-arrivals", label: "New arrivals" };
const approachLink = { href: "/#approach", label: "Our approach" };

export async function SiteHeader() {
  const collections = await getCollections();
  const shopLinks = collections.map(({ id, name }) => ({ href: `/#${id}`, label: name }));

  return (
    <header className="site-bar">
      <div>
        <MobileMenu links={[newArrivalsLink, ...shopLinks, approachLink]} />
        <nav aria-label="Main" className="hidden gap-6 md:flex">
          <Suspense
            fallback={
              <Link href={newArrivalsLink.href} className="link-nav">
                {newArrivalsLink.label}
              </Link>
            }
          >
            <NavLink href={newArrivalsLink.href}>{newArrivalsLink.label}</NavLink>
          </Suspense>
          {shopLinks.map((link) => (
            <Link key={link.href} href={link.href} className="link-nav">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <Link href="/" className="text-heading tracking-tight">
        Atelier Store
      </Link>
      <div>
        <Link href={approachLink.href} className="link-nav max-md:hidden">
          {approachLink.label}
        </Link>
      </div>
    </header>
  );
}
