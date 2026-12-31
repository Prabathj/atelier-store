import Link from "next/link";

export default function AdminNotFound() {
  return (
    <main id="main" className="container-page flex flex-1 flex-col items-start justify-center py-section">
      <h1 className="text-title">We can’t find that page</h1>
      <p className="mt-2 text-muted">The link may be wrong, or your account can’t open it.</p>
      <Link href="/account" className="btn btn-primary mt-stack">
        Back to your account
      </Link>
    </main>
  );
}
