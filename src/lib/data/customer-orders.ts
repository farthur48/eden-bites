import "server-only";

import { hasPublicEnv } from "@/lib/env";
import type { OrderStatus } from "@/lib/orders/types";
import { createClient } from "@/lib/supabase/server";

export type CustomerOrderSummary = {
  reference: string;
  /** What customers see, e.g. EB-20261213-001. */
  orderNumber: string;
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
  order_number: string | null;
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
        "reference, order_number, created_at, status, fulfilment_method, total_pesewas, delivery_fee_status, order_items(product_name, quantity)",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) return { status: "error", orders: [] };

    return {
      status: "ready",
      orders: ((data ?? []) as unknown as Row[]).map((row) => ({
        reference: row.reference,
        orderNumber: row.order_number || row.reference,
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

export type LastOrderLine = {
  productId: string | null;
  productName: string;
  quantity: number;
  options: Array<{ groupId?: string; optionId?: string; quantity?: number }>;
  specialInstructions: string | null;
};

export type LastOrder = CustomerOrderSummary & { lines: LastOrderLine[] };

/** The signed-in customer's most recent order, with what's needed to order it again. */
export async function getLastCustomerOrder(userId: string): Promise<LastOrder | null> {
  if (!hasPublicEnv()) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .select(
        "reference, order_number, created_at, status, fulfilment_method, total_pesewas, delivery_fee_status, order_items(product_id, product_name, quantity, options, special_instructions)",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;

    const row = data as unknown as Omit<Row, "order_items"> & {
      order_items: Array<{
        product_id: string | null;
        product_name: string;
        quantity: number;
        options: unknown;
        special_instructions: string | null;
      }> | null;
    };
    const items = row.order_items ?? [];

    return {
      reference: row.reference,
      orderNumber: row.order_number || row.reference,
      createdAt: row.created_at,
      status: row.status,
      fulfilmentMethod: row.fulfilment_method,
      totalPesewas: row.total_pesewas,
      deliveryFeePending: row.fulfilment_method === "delivery" && row.delivery_fee_status === "pending",
      items: items.map((item) => ({ name: item.product_name, quantity: item.quantity })),
      lines: items.map((item) => ({
        productId: item.product_id,
        productName: item.product_name,
        quantity: item.quantity,
        options: Array.isArray(item.options) ? (item.options as LastOrderLine["options"]) : [],
        specialInstructions: item.special_instructions,
      })),
    };
  } catch {
    return null;
  }
}
