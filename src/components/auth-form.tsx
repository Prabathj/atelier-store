"use client";

import { useEffect, useId, useState, type FormEvent } from "react";

import { authClient } from "@/lib/auth-client";

type AuthFormProps = {
  mode: "sign-in" | "sign-up";
};

/** Server messages can contain internal details, so only known errors get a specific message. */
function getErrorMessage({ code, status }: { code?: string; status: number }) {
  if (status === 429) return "Too many attempts. Wait a moment, then try again.";

  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email or password isn’t right. Please try again.";
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with this email already exists. Sign in instead.";
    case "INVALID_EMAIL":
    // The email is the only field the browser accepts more loosely than the server.
    case "VALIDATION_ERROR":
      return "Enter a full email address, such as name@example.com.";
    case "PASSWORD_TOO_SHORT":
    case "PASSWORD_TOO_LONG":
      return "Use a password of 8 to 128 characters.";
    default:
      return "Something went wrong. Please try again.";
  }
}

/** Only known places, so that a link to this page cannot send people to another site. */
function getDestination() {
  const from = new URLSearchParams(window.location.search).get("from");
  return from === "cart" ? "/cart" : "/account";
}

export function AuthForm({ mode }: AuthFormProps) {
  const id = useId();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const isSignUp = mode === "sign-up";

  // The browser can restore this page as it was left, with the form still submitting.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));

    setError(undefined);
    setPending(true);
    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name: String(data.get("name")).trim(), email, password })
        : await authClient.signIn.email({ email, password });

      if (!result.error) {
        // A full page load drops anything the router kept from before the sign-in.
        window.location.assign(getDestination());
        return;
      }
      setError(getErrorMessage(result.error));
    } catch {
      setError("We couldn’t reach the store. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    // `post` keeps the password out of the URL if the form is sent before the page is interactive.
    <form method="post" onSubmit={handleSubmit} className="mt-stack grid gap-5">
      {isSignUp && (
        <div>
          <label htmlFor={`${id}-name`} className="field-label">
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            required
            // At least one character that is not a space.
            pattern=".*\S.*"
            title="Enter your name"
            className="field"
          />
        </div>
      )}
      <div>
        <label htmlFor={`${id}-email`} className="field-label">
          Email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field"
        />
      </div>
      <div>
        <label htmlFor={`${id}-password`} className="field-label">
          Password
        </label>
        <input
          id={`${id}-password`}
          name="password"
          type="password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          required
          minLength={isSignUp ? 8 : undefined}
          // No maxLength: browsers would shorten a pasted password without saying so.
          aria-describedby={isSignUp ? `${id}-password-hint` : undefined}
          className="field"
        />
        {isSignUp && (
          <p id={`${id}-password-hint`} className="mt-1 text-caption text-muted">
            At least 8 characters
          </p>
        )}
      </div>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
      <button type="submit" disabled={pending} className="btn btn-primary">
        {isSignUp
          ? pending
            ? "Creating account…"
            : "Create account"
          : pending
            ? "Signing in…"
            : "Sign in"}
      </button>
    </form>
  );
}
