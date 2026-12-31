import type { Metadata } from "next";
import Link from "next/link";

import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Create an account | Atelier Store",
};

export default function SignUpPage() {
  return (
    <main id="main" className="flex-1">
      <div className="mx-auto w-full max-w-md px-gutter py-section">
        <h1 className="text-title">Create an account</h1>
        <AuthForm mode="sign-up" />
        <p className="mt-stack text-muted">
          Already have an account?{" "}
          <Link href="/sign-in" className="link text-ink">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
