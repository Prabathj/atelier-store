"use client";

import { useEffect, useState } from "react";

import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);

  // After sign-out, Back can restore this page as it was left, private details included.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  async function handleClick() {
    setFailed(false);
    setPending(true);
    try {
      const { error } = await authClient.signOut();
      if (!error) {
        // A full page load, because the router keeps visited pages in the document.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/");
        return;
      }
    } catch {
      // Reported below, like an error response.
    }
    setFailed(true);
    setPending(false);
  }

  return (
    <div>
      <button type="button" disabled={pending} onClick={handleClick} className="link-nav cursor-pointer disabled:cursor-not-allowed disabled:opacity-45">
        {pending ? "Signing out…" : "Sign out"}
      </button>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {failed && "We couldn’t sign you out. Please try again."}
      </p>
    </div>
  );
}
