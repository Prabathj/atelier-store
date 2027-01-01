"use client";

import type { MouseEvent } from "react";

import { removeFromCart, updateCartQuantity, type CartActionState } from "@/app/cart/actions";
import { useCartAction } from "./use-cart-action";

type CartLineControlsProps = {
  productId: string;
  size: string;
  name: string;
  quantity: number;
  /** What the cart holds. Higher than `quantity` if the stock has dropped. */
  savedQuantity: number;
  stock: number;
};

const REMOVE = "remove";

/** One action for the whole line, so that it only ever shows the latest result. */
async function changeLine(previous: CartActionState, formData: FormData) {
  if (formData.get("change") !== REMOVE) return updateCartQuantity(previous, formData);

  const result = await removeFromCart(previous, formData);
  // The button is gone, so move focus to the page title.
  if (result.status === "success") document.getElementById("cart-title")?.focus();
  return result;
}

export function CartLineControls({
  productId,
  size,
  name,
  quantity,
  savedQuantity,
  stock,
}: CartLineControlsProps) {
  const [state, change, pending] = useCartAction(changeLine);
  const item = `${name}, ${size}`;

  // `aria-disabled` instead of `disabled`, so keyboard focus stays on the button.
  const disableWhen = (disabled: boolean) => ({
    "aria-disabled": disabled,
    onClick: (event: MouseEvent) => {
      if (disabled) event.preventDefault();
    },
  });

  const itemFields = (
    <>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="size" value={size} />
    </>
  );
  const stepClass = "btn-icon aria-disabled:cursor-not-allowed aria-disabled:opacity-45";

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {stock > 0 && (
          // The buttons send the new quantity, not a difference, so a repeated request is harmless.
          <form
            action={change}
            role="group"
            aria-label={`Quantity of ${item}`}
            className="flex items-center border border-line-strong"
          >
            {itemFields}
            <input type="hidden" name="savedQuantity" value={savedQuantity} />
            <button
              type="submit"
              name="quantity"
              value={quantity - 1}
              aria-label="Decrease quantity"
              className={stepClass}
              {...disableWhen(pending || quantity <= 1)}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" aria-hidden="true">
                <path d="M0 6h12" />
              </svg>
            </button>
            <output className="min-w-8 text-center tabular-nums">{quantity}</output>
            <button
              type="submit"
              name="quantity"
              value={quantity + 1}
              aria-label="Increase quantity"
              className={stepClass}
              {...disableWhen(pending || quantity >= stock)}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" aria-hidden="true">
                <path d="M0 6h12M6 0v12" />
              </svg>
            </button>
          </form>
        )}
        <form action={change}>
          {itemFields}
          <input type="hidden" name="change" value={REMOVE} />
          <button
            type="submit"
            aria-label={`Remove ${item}`}
            className="link-nav cursor-pointer aria-disabled:cursor-not-allowed aria-disabled:opacity-45"
            {...disableWhen(pending)}
          >
            Remove
          </button>
        </form>
      </div>
      <p role="alert" className="mt-2 text-sm text-danger empty:hidden">
        {state.message}
      </p>
    </div>
  );
}
