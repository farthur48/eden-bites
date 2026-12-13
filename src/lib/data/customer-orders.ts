import "server-only";

import { hasPublicEnv } from "@/lib/env";
import type { OrderStatus } from "@/lib/orders/types";
import { createClient } from "@/lib/supabase/server";

export type CustomerOrderSummary = {
  reference: string;
  createdAt: string;
  status: OrderStatus;
  fulfilmentMethod: "delivery" | "pickup";
  totalPesewas: number;
  deliveryFeePending: boolean;
  items: Array<{ name: string; quantity: number }>;
};

export type CustomerOrdersResult =
  | { status: "ready"; orders: CustomerOrderSummary[] }
  | { status: "error"; orders: [] };

type Row = {
  reference: string;
  created_at: string;
  status: OrderStatus;
  fulfilment_method: "delivery" | "pickup";
  total_pesewas: number;
  delivery_fee_status: string;
  order_items: Array<{ product_name: string; quantity: number }> | null;
};

/**
 * The signed-in customer's own orders, newest first.
 *
 * Uses the customer's session, so Row Level Security applies. The explicit
 * user_id filter matters too: RLS also lets admins read every order, and an
 * admin's "My Orders" must still show only their own.
 */
export async function getCustomerOrders(userId: string): Promise<CustomerOrdersResult> {
  if (!hasPublicEnv()) return { status: "ready", orders: [] };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select(
        "reference, created_at, status, fulfilment_method, total_pesewas, delivery_fee_status, order_items(product_name, quantity)",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) return { status: "error", orders: [] };

    return {
      status: "ready",
      orders: ((data ?? []) as unknown as Row[]).map((row) => ({
        reference: row.reference,
        createdAt: row.created_at,
        status: row.status,
        fulfilmentMethod: row.fulfilment_method,
        totalPesewas: row.total_pesewas,
        deliveryFeePending: row.fulfilment_method === "delivery" && row.delivery_fee_status === "pending",
        items: (row.order_items ?? []).map((item) => ({ name: item.product_name, quantity: item.quantity })),
      })),
    };
  } catch {
    return { status: "error", orders: [] };
  }
}
