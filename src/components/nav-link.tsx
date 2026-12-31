"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = {
  href: string;
  children: React.ReactNode;
};

/** Navigation link that marks the current page. Needs a <Suspense> parent on dynamic routes. */
export function NavLink({ href, children }: NavLinkProps) {
  const isCurrent = usePathname() === href;

  return (
    <Link href={href} aria-current={isCurrent ? "page" : undefined} className="link-nav">
      {children}
    </Link>
  );
}
