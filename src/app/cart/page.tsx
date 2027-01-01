import type { Metadata } from "next";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { CartLineControls } from "@/components/cart-line-controls";
import { CartSync } from "@/components/cart-sync";
import { CheckoutButton } from "@/components/checkout-button";
import { LeaveCheckout } from "@/components/checkout-status";
import { getCart, getCartVersion, type CartLine } from "@/lib/cart";
import { CHECKOUT_COOKIE_NAME } from "@/lib/cart-count";
import { formatPrice } from "@/lib/product";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Cart | Atelier Store",
};

export default function CartPage() {
  return (
    <main id="main" className="flex-1">
      <div className="container-page pt-stack pb-section">
        {/* Takes focus when a line is removed. */}
        <h1 id="cart-title" tabIndex={-1} className="text-title">
          Cart
        </h1>
        <Suspense fallback={<CartSkeleton />}>
          <CartContents />
        </Suspense>
      </div>
    </main>
  );
}

async function CartContents() {
  const [{ lines, subtotal, count }, session] = await Promise.all([getCart(), getSession()]);
  const checkoutOpen = session !== null && (await cookies()).has(CHECKOUT_COOKIE_NAME);

  if (lines.length === 0) {
    return (
      <>
        <CartSync count={count} />
        {checkoutOpen && <LeaveCheckout />}
        <p className="mt-2 text-muted">Your cart is empty.</p>
        <Link href="/new-arrivals" className="btn btn-primary mt-stack">
          See new arrivals
        </Link>
      </>
    );
  }

  return (
    <div className="split mt-stack">
      <CartSync count={count} />
      {checkoutOpen && <LeaveCheckout />}
      <ul className="border-t">
        {lines.map((line, index) => (
          <CartItem
            key={JSON.stringify([line.productId, line.size])}
            line={line}
            loading={index < 4 ? "eager" : "lazy"}
          />
        ))}
      </ul>
      <section aria-labelledby="summary-title" className="border-t pt-4 lg:ml-stack">
        <h2 id="summary-title" className="sr-only">
          Summary
        </h2>
        <p className="flex justify-between gap-4 text-heading">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatPrice(subtotal)}</span>
        </p>
        <p className="mt-2 text-caption text-muted">
          Free shipping within Australia. Items are not reserved until you check out.
        </p>
        {count > 0 &&
          (session ? (
            <CheckoutButton cartVersion={getCartVersion(lines)} />
          ) : (
            <Link href="/sign-in?from=cart" className="btn btn-primary mt-stack w-full">
              Sign in to check out
            </Link>
          ))}
      </section>
    </div>
  );
}

function CartItem({ line, loading }: { line: CartLine; loading: "eager" | "lazy" }) {
  const { productId, size, name, detail, price, quantity, savedQuantity, stock } = line;

  return (
    <li className="flex gap-4 border-b py-4">
      <div className="media-frame aspect-portrait w-24 shrink-0 self-start md:w-32">
        <Image
          src={line.image}
          alt={line.alt}
          fill
          sizes="(min-width: 48rem) 8rem, 6rem"
          loading={loading}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-4">
          <h2 className="font-medium">
            <Link href={`/products/${productId}`} className="link">
              {name}
            </Link>
          </h2>
          <p className="tabular-nums">{stock > 0 ? formatPrice(price * quantity) : "Sold out"}</p>
        </div>
        <p className="text-caption text-muted">{detail}</p>
        <p className="text-caption text-muted">
          {size}
          {quantity > 1 && ` · ${formatPrice(price)} each`}
        </p>
        {stock === 0 ? (
          <p className="mt-2 text-sm">No longer in stock, so it’s not in your subtotal.</p>
        ) : (
          quantity < savedQuantity && (
            <p className="mt-2 text-sm">
              Only {stock} left, so we reduced your quantity from {savedQuantity}.
            </p>
          )
        )}
        <CartLineControls
          productId={productId}
          size={size}
          name={name}
          quantity={quantity}
          savedQuantity={savedQuantity}
          stock={stock}
        />
      </div>
    </li>
  );
}

function CartSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your cart
      </p>
      <div aria-hidden="true" className="split mt-stack">
        <div className="border-t">
          <div className="flex gap-4 border-b py-4">
            <div className="media-frame aspect-portrait w-24 shrink-0 md:w-32" />
            <div className="flex-1">
              <div className="h-4 w-2/5 bg-surface" />
              <div className="mt-3 h-3 w-1/3 bg-surface" />
            </div>
          </div>
        </div>
        <div className="border-t pt-4 lg:ml-stack">
          <div className="h-5 w-full bg-surface" />
        </div>
      </div>
    </>
  );
}
