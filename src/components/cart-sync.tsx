"use client";

import { startTransition, useEffect, useRef } from "react";

import { syncCart } from "@/app/cart/actions";
import { announceCartCount, readCartCount } from "@/lib/cart-count";

function sync() {
  startTransition(async () => {
    try {
      await syncCart();
      announceCartCount();
    } catch {
      // Offline. The page stays as it is, and every change is checked on the server anyway.
    }
  });
}

/**
 * Keeps the cart page current when the visitor returns to it, because another tab or page may have
 * changed the cart. Also has the server correct the header's count when the two differ, for
 * example after stock dropped.
 */
export function CartSync({ count }: { count: number }) {
  const shownBefore = useRef(false);

  useEffect(() => {
    // The router keeps this page when the visitor leaves it, and runs effects again on return.
    if (shownBefore.current) sync();
    shownBefore.current = true;

    const handleVisibility = () => {
      if (document.visibilityState === "visible") sync();
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) sync();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  useEffect(() => {
    if (readCartCount() !== count) sync();
    // The header may not have noticed a change that another tab made.
    else announceCartCount();
  }, [count]);

  return null;
}
