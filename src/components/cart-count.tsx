"use client";

import { useSyncExternalStore } from "react";

import { readCartCount, subscribeToCartCount } from "@/lib/cart-count";

/** Units in the cart, as "(2)". Until the browser has read it, only its space is reserved. */
export function CartCount() {
  const count = useSyncExternalStore(subscribeToCartCount, readCartCount, () => null);

  return (
    <span className={`tabular-nums ${count === null ? "invisible" : ""}`}>({count ?? 0})</span>
  );
}
