import type { PaymentStatus } from "./orders";

export const paymentLabels: Record<PaymentStatus, string> = {
  pending: "Awaiting payment",
  processing: "Payment processing",
  paid: "Paid",
  cancelled: "Cancelled",
};

const dateFormat = new Intl.DateTimeFormat("en-AU", {
  dateStyle: "long",
  timeZone: "Australia/Sydney",
});

export function formatOrderDate(date: Date): string {
  return dateFormat.format(date);
}

/** Short form of the id, for people. */
export function getOrderLabel(id: string): string {
  return id.slice(0, 8).toUpperCase();
}
