import Link from "next/link";
import { Suspense } from "react";

import { getSession } from "@/lib/session";
import { NavLink } from "./nav-link";
import { SignOutButton } from "./sign-out-button";

/** Account sections: a row on phones, a column beside the page from md. */
export function AccountNav() {
  return (
    <nav aria-label="Account" className="max-md:border-b max-md:pb-2">
      <ul className="flex flex-wrap gap-x-6 md:flex-col">
        <li>
          <NavLink href="/account">Account information</NavLink>
        </li>
        <Suspense>
          <AdminItem />
        </Suspense>
        <li>
          <SignOutButton />
        </li>
      </ul>
    </nav>
  );
}

/** Only hides the link. The admin page checks the role itself. */
async function AdminItem() {
  const session = await getSession();
  if (session?.user.role !== "admin") return null;

  return (
    <li>
      <Link href="/admin" className="link-nav">
        Admin
      </Link>
    </li>
  );
}
