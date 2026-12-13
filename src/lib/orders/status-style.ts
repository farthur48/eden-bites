import type { OrderStatus } from "@/lib/orders/types";

/**
 * One set of order-status colours, used by customers and admin alike, so a
 * status always looks the same everywhere. Brand colours only.
 */
export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-brand-gold-soft text-brand-gold-ink",
  preparing: "bg-brand-green-wash text-brand-green",
  out_for_delivery: "bg-brand-lime text-brand-black",
  completed: "bg-brand-green text-white",
  cancelled: "bg-red-100 text-red-800",
};
