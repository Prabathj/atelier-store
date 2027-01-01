// The number shown in the header's Cart link. The header is on static pages, so the browser reads
// it from its own cookie, which holds nothing but the number. The cart itself is in
// src/lib/cart.ts. Only the server writes either cookie, always both together, so they expire at
// the same time. Sign-out deletes them, in src/lib/auth.ts. Safe to import from client and server code.

export const CART_COOKIE_NAME = "cart";
export const COUNT_COOKIE_NAME = "cart-count";
/** The order this browser is paying for. Not readable in the browser. */
export const CHECKOUT_COOKIE_NAME = "checkout-order";

const CHANGE_EVENT = "cart-count-change";

/** Browser only. */
export function readCartCount(): number {
  const match = document.cookie.match(new RegExp(`(?:^|; )${COUNT_COOKIE_NAME}=(\\d{1,6})(?:;|$)`));
  return match ? Number(match[1]) : 0;
}

/** Browser only. Call it after a Server Action has changed the cookie. */
export function announceCartCount() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Browser only. Also covers changes in other tabs, and pages restored by Back. */
export function subscribeToCartCount(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("pageshow", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("pageshow", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}
