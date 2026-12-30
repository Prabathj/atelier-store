import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main id="main" className="container-page flex flex-1 flex-col items-start justify-center py-section">
      <h1 className="text-title">We can’t find that product</h1>
      <p className="mt-2 text-muted">The link may be wrong, or the piece is no longer listed.</p>
      <Link href="/" className="btn btn-primary mt-stack">
        Back to the homepage
      </Link>
    </main>
  );
}
