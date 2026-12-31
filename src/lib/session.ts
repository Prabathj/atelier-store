// Server-only: the access checks for protected pages, actions and route handlers.
// Call them wherever private data is read or changed. A check in a layout is not enough, because
// layouts do not run again on client navigation, and src/proxy.ts only looks for a cookie.

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { auth } from "@/lib/auth";

/** The current session, or null. Pages that read it need a <Suspense> boundary. */
export const getSession = cache(async () => {
  // Link prefetches also render with the visitor's cookies, but stop unfinished database calls,
  // which Better Auth reports as errors. This makes them stop here instead.
  await connection();
  return auth.api.getSession({ headers: await headers() });
});

/** The signed-in user. Everyone else is sent to the sign-in page. */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session.user;
}

/** The signed-in admin. Customers get a not-found page. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}
