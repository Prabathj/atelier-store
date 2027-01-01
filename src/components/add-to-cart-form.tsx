"use client";

import Link from "next/link";
import { startTransition, type FormEvent } from "react";

import { addToCart } from "@/app/cart/actions";
import { getStock, type ProductSize } from "@/lib/product";
import { useCartAction } from "./use-cart-action";

type AddToCartFormProps = {
  productId: string;
  sizes: ProductSize[];
};

/** The stock shown here can be a few minutes old. The action checks the current stock. */
export function AddToCartForm({ productId, sizes }: AddToCartFormProps) {
  const [state, add, pending] = useCartAction(addToCart);
  const soldOut = sizes.every(({ quantity }) => quantity <= 0);

  // React resets a form after its `action` runs, which would clear the chosen size.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => add(data));
  }

  return (
    <form action={add} onSubmit={handleSubmit} className="mt-stack">
      <input type="hidden" name="productId" value={productId} />
      {sizes.length === 1 ? (
        <input type="hidden" name="size" value={sizes[0].label} />
      ) : (
        <fieldset className="mb-stack">
          <legend className="text-heading">Size</legend>
          <div className="mt-3 border-t">
            {sizes.map(({ label, quantity }) => {
              const stock = getStock(quantity);
              const unavailable = stock.status === "sold-out";
              return (
                <label
                  key={label}
                  className={`flex items-center gap-3 border-b py-3 ${unavailable ? "cursor-not-allowed text-muted" : "cursor-pointer"}`}
                >
                  <input
                    type="radio"
                    name="size"
                    value={label}
                    required
                    disabled={unavailable}
                    className="size-4 accent-ink"
                  />
                  <span className={unavailable ? "line-through" : undefined}>{label}</span>
                  <span className={`ml-auto ${stock.status === "low-stock" ? "font-medium" : ""}`}>
                    {stock.label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      <button
        type="submit"
        disabled={soldOut}
        aria-disabled={pending || undefined}
        className="btn btn-primary w-full"
      >
        {soldOut ? "Sold out" : pending ? "Adding…" : "Add to cart"}
      </button>
      <div role="status" className="mt-3 text-sm empty:hidden">
        {state.status === "success" && (
          <>
            {state.message}{" "}
            <Link href="/cart" className="link">
              View cart
            </Link>
          </>
        )}
      </div>
      <p role="alert" className="mt-3 text-sm text-danger empty:hidden">
        {state.status === "error" && state.message}
      </p>
    </form>
  );
}
