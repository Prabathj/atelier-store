"use server";

// These actions are public on purpose: guests have carts too, and each action only changes the
// caller's own cookie. Next.js checks the origin of the request.

import { refresh } from "next/cache";

import {
  isCountCurrent,
  isSameItem,
  loadLines,
  MAX_CART_LINES,
  readSavedLines,
  saveLines,
} from "@/lib/cart";

export type CartActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Where the browser goes next. Only checkout sets it. */
  url?: string;
};

function failure(message: string): CartActionState {
  return { status: "error", message };
}

function unexpectedFailure(error: unknown): CartActionState {
  console.error("Cart action failed", error);
  return failure("Something went wrong. Please try again.");
}

function readItem(formData: FormData) {
  const productId = formData.get("productId");
  const size = formData.get("size");
  if (typeof productId !== "string" || typeof size !== "string") return null;
  return { productId, size };
}

/** Adds one unit. */
export async function addToCart(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const item = readItem(formData);
  if (!item) return failure("Choose a size first.");

  try {
    const saved = await readSavedLines();
    const inCart = saved.find((line) => isSameItem(line, item))?.quantity ?? 0;
    const quantity = inCart + 1;
    const lines = await loadLines([
      ...saved.filter((line) => !isSameItem(line, item)),
      { ...item, quantity },
    ]);

    const added = lines.find((line) => isSameItem(line, item));
    if (!added) return failure("This item is no longer available.");
    if (added.stock === 0) return failure("Sorry, this has just sold out.");
    if (quantity > added.stock) {
      return failure(
        added.stock === 1
          ? "Only 1 available, and it’s already in your cart."
          : `Only ${added.stock} available, and they’re already in your cart.`,
      );
    }
    if (lines.length > MAX_CART_LINES) {
      return failure("Your cart is full. Remove an item to add this one.");
    }

    await saveLines(lines);
    return {
      status: "success",
      message: `Added to your cart. You have ${quantity} of this item.`,
    };
  } catch (error) {
    return unexpectedFailure(error);
  }
}

/**
 * Sets the quantity of an item that is already in the cart. `savedQuantity` is the quantity the
 * page was showing: if the cart has changed since, for example in another tab, nothing is saved.
 */
export async function updateCartQuantity(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const item = readItem(formData);
  const input = formData.get("quantity");
  if (!item || typeof input !== "string" || !/^[1-9]\d{0,5}$/.test(input)) {
    return failure("Choose a quantity of 1 or more.");
  }
  const quantity = Number(input);

  try {
    const lines = await loadLines(await readSavedLines());
    const line = lines.find((other) => isSameItem(other, item));

    if (!line || quantity > line.stock) {
      // Show the stock that caused the refusal.
      refresh();
      if (!line) return failure("This item is no longer in your cart.");
      if (line.stock === 0) return failure("Sorry, this has just sold out.");
      return failure(`Only ${line.stock} available.`);
    }

    // A repeated request finds the new quantity already saved, which is fine.
    const isStale = formData.get("savedQuantity") !== String(line.savedQuantity);
    if (isStale && line.savedQuantity !== quantity) {
      refresh();
      return failure("Your cart has changed since you opened this page. Please try again.");
    }

    line.savedQuantity = quantity;
    await saveLines(lines);
    return { status: "success" };
  } catch (error) {
    return unexpectedFailure(error);
  }
}

export async function removeFromCart(
  _previous: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const item = readItem(formData);
  if (!item) return failure("Something went wrong. Please try again.");

  try {
    const lines = await loadLines(await readSavedLines());
    await saveLines(lines.filter((line) => !isSameItem(line, item)));
    return { status: "success" };
  } catch (error) {
    return unexpectedFailure(error);
  }
}

/**
 * Renders the cart page again with current data. It saves only when the header's count is wrong, so
 * that it does not overwrite a change another tab is making at the same moment.
 */
export async function syncCart() {
  try {
    const lines = await loadLines(await readSavedLines());
    if (await isCountCurrent(lines)) refresh();
    else await saveLines(lines);
  } catch (error) {
    console.error("Cart sync failed", error);
  }
}
