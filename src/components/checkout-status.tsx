"use client";

import Link from "next/link";
import { startTransition, useEffect, useState } from "react";

import { confirmOrder, leaveCheckout } from "@/app/cart/checkout-actions";
import { announceCartCount } from "@/lib/cart-count";

const CHECK_INTERVAL_MS = 3000;
const MAX_CHECKS = 10;

/** True while the browser is on its way to Stripe, when the checkout must stay open. */
let leavingForPayment = false;

export function setLeavingForPayment(leaving: boolean) {
  leavingForPayment = leaving;
}

/**
 * On the cart page while a checkout is open. Being here means that the customer left the payment
 * page, so this ends the checkout and puts the reserved items back in stock.
 */
export function LeaveCheckout() {
  useEffect(() => {
    const leave = () => {
      startTransition(async () => {
        try {
          await leaveCheckout();
          announceCartCount();
        } catch {
          // Offline. The checkout expires by itself.
        }
      });
    };
    if (!leavingForPayment) leave();

    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      leavingForPayment = false;
      leave();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  return null;
}

/** On an order's page until the payment is settled and the cart is up to date. */
export function ConfirmPayment({ orderId, waiting }: { orderId: string; waiting: boolean }) {
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    let active = true;
    let checks = 0;
    let timer: ReturnType<typeof setTimeout>;

    const check = () => {
      startTransition(async () => {
        let done = false;
        try {
          done = await confirmOrder(orderId);
          announceCartCount();
        } catch {
          // Offline. Tried again below.
        }
        if (!active || done) return;
        checks += 1;
        if (checks < MAX_CHECKS) timer = setTimeout(check, CHECK_INTERVAL_MS);
        else setGaveUp(true);
      });
    };
    check();

    return () => {
      active = false;
      clearTimeout(timer);
      setGaveUp(false);
    };
  }, [orderId]);

  if (!waiting) return null;
  return (
    <p role="status" className="mt-2 text-muted">
      {gaveUp ? (
        <>
          We haven’t received a payment for this order yet. If you have paid, check this page again
          in a few minutes. If not,{" "}
          <Link href="/cart" className="link text-ink">
            go back to your cart
          </Link>
          .
        </>
      ) : (
        "We’re confirming your payment. This usually takes a few seconds."
      )}
    </p>
  );
}
