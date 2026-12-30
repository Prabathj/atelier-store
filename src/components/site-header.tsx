import Link from "next/link";

import { getCollections } from "@/lib/catalogue";
import { MobileMenu } from "./mobile-menu";

const approachLink = { href: "/#approach", label: "Our approach" };

export async function SiteHeader() {
  const collections = await getCollections();
  const shopLinks = collections.map(({ id, name }) => ({ href: `/#${id}`, label: name }));

  return (
    <header className="site-bar">
      <div>
        <MobileMenu links={[...shopLinks, approachLink]} />
        <nav aria-label="Main" className="hidden gap-6 md:flex">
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
