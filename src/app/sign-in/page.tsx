import type { Metadata } from "next";

import { AuthForm } from "@/components/auth-form";
import { AuthSwitchLink } from "@/components/auth-switch-link";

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
          <AuthSwitchLink href="/sign-up">Create an account</AuthSwitchLink>
        </p>
      </div>
    </main>
  );
}
