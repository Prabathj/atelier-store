import type { Metadata } from "next";
import Link from "next/link";

import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Sign in | Atelier Store",
};

export default function SignInPage() {
  return (
    <main id="main" className="flex-1">
      <div className="mx-auto w-full max-w-md px-gutter py-section">
        <h1 className="text-title">Sign in</h1>
        <AuthForm mode="sign-in" />
        <p className="mt-stack text-muted">
          New here?{" "}
          <Link href="/sign-up" className="link text-ink">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
