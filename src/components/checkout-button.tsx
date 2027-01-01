"use client";

import { useEffect, useState } from "react";

import type { CartActionState } from "@/app/cart/actions";
import { startCheckout } from "@/app/cart/checkout-actions";
import { setLeavingForPayment } from "./checkout-status";
import { useCartAction } from "./use-cart-action";

/** `cartVersion` is what this page shows. The server compares it, and never charges from it. */
export function CheckoutButton({ cartVersion }: { cartVersion: string }) {
  const [opening, setOpening] = useState(false);

  async function openPaymentPage(previous: CartActionState, formData: FormData) {
    // Before the action: its response already renders the cart with the new checkout in it.
    setLeavingForPayment(true);
    let result: CartActionState | undefined;
    try {
      result = await startCheckout(previous, formData);
      return result;
    } finally {
      if (result?.url) {
        setOpening(true);
        window.location.assign(result.url);
      } else {
        setLeavingForPayment(false);
      }
    }
  }
  const [state, checkout, pending] = useCartAction(openPaymentPage);

  // Back can restore this page as it was left.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setOpening(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const busy = pending || opening;
  return (
    <form action={checkout} className="mt-stack">
      <input type="hidden" name="cartVersion" value={cartVersion} />
      {/* `aria-disabled` instead of `disabled`, so keyboard focus stays on the button. */}
      <button
        type="submit"
        aria-disabled={busy || undefined}
        onClick={(event) => {
          if (busy) event.preventDefault();
        }}
        className="btn btn-primary w-full"
      >
        {busy ? "Opening payment…" : "Checkout"}
      </button>
      <p role="alert" className="mt-3 text-sm text-danger empty:hidden">
        {state.status === "error" && state.message}
      </p>
    </form>
  );
}
