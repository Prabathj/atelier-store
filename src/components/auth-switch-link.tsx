"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

type AuthSwitchLinkProps = {
  href: "/sign-in" | "/sign-up";
  children: React.ReactNode;
};

/** Link between sign-in and sign-up that remembers a customer who came from the cart. */
export function AuthSwitchLink(props: AuthSwitchLinkProps) {
  return (
    <Suspense
      fallback={
        <Link href={props.href} className="link text-ink">
          {props.children}
        </Link>
      }
    >
      <SwitchLink {...props} />
    </Suspense>
  );
}

function SwitchLink({ href, children }: AuthSwitchLinkProps) {
  const fromCart = useSearchParams().get("from") === "cart";

  return (
    <Link href={fromCart ? `${href}?from=cart` : href} className="link text-ink">
      {children}
    </Link>
  );
}
