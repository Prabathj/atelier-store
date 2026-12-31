import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Admin | Atelier Store",
  robots: { index: false },
};

export default function AdminPage() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <Suspense
        fallback={<p className="container-reading py-section text-muted">Checking your access…</p>}
      >
        <AdminHome />
      </Suspense>
    </main>
  );
}

async function AdminHome() {
  const admin = await requireAdmin();

  return (
    <div className="container-reading py-section">
      <h1 className="text-title">Admin</h1>
      <p className="mt-2 text-muted">
        Signed in as {admin.name}. There are no store management tools yet.
      </p>
      <Link href="/account" className="btn btn-secondary mt-stack">
        Back to your account
      </Link>
    </div>
  );
}
