import Link from "next/link";
import { Suspense } from "react";

import { getCollections } from "@/lib/catalogue";
import { CartCount } from "./cart-count";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

const newArrivalsLink = { href: "/new-arrivals", label: "New arrivals" };
const cartLabel = (
  <span className="whitespace-nowrap">
    Cart <CartCount />
  </span>
);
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
      <div className="flex gap-4 md:gap-6">
        <Link href={approachLink.href} className="link-nav max-md:hidden">
          {approachLink.label}
        </Link>
        {/* The same link for everyone: reading the session here would make every page dynamic. */}
        <Suspense
          fallback={
            <Link href="/account" className="link-nav">
              Account
            </Link>
          }
        >
          <NavLink href="/account">Account</NavLink>
        </Suspense>
        {/* The browser fills in the count, for the same reason. */}
        <Suspense
          fallback={
            <Link href="/cart" className="link-nav">
              {cartLabel}
            </Link>
          }
        >
          <NavLink href="/cart">{cartLabel}</NavLink>
        </Suspense>
      </div>
    </header>
  );
}
