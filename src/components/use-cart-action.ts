"use client";

import { useActionState, useLayoutEffect, useState } from "react";

import type { CartActionState } from "@/app/cart/actions";
import { announceCartCount } from "@/lib/cart-count";

type CartAction = (previous: CartActionState, formData: FormData) => Promise<CartActionState>;

const idle: CartActionState = { status: "idle" };

/** `useActionState` for the cart's Server Actions, with everything their forms have in common. */
export function useCartAction(action: CartAction) {
  async function run(previous: CartActionState, formData: FormData): Promise<CartActionState> {
    try {
      const result = await action(previous, formData);
      // The response has already updated the cookie.
      announceCartCount();
      return result;
    } catch {
      // The request itself failed. Uncaught, this would replace the page with an error screen.
      return {
        status: "error",
        message: "We couldn’t reach the store. Check your connection and try again.",
      };
    }
  }
  const [state, dispatch, pending] = useActionState(run, idle);

  // The router keeps visited pages with their state. Without this, an old message would still be
  // there when the visitor comes back.
  const [dismissed, setDismissed] = useState<CartActionState>(idle);
  useLayoutEffect(() => () => setDismissed(state), [state]);

  return [state === dismissed ? idle : state, dispatch, pending] as const;
}
