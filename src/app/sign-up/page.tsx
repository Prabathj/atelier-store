import type { Metadata } from "next";

import { AuthForm } from "@/components/auth-form";
import { AuthSwitchLink } from "@/components/auth-switch-link";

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
          <AuthSwitchLink href="/sign-in">Sign in</AuthSwitchLink>
        </p>
      </div>
    </main>
  );
}
