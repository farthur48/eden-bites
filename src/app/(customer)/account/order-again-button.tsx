"use client";

import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";

import type { ReorderItem } from "@/lib/account/reorder";
import { createCartItem } from "@/lib/cart/cart";
import { addToCart } from "@/lib/cart/store";

export function OrderAgainButton({ items }: { items: ReorderItem[] }) {
  const router = useRouter();

  function handleClick() {
    for (const item of items) {
      addToCart(createCartItem(item.product, item.options, item.quantity, item.specialInstructions));
    }
    router.push("/cart");
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 rounded-full bg-brand-lime px-4 py-2 text-xs font-bold text-brand-green hover:bg-brand-lime-deep"
    >
      <RotateCcw className="size-3.5" aria-hidden="true" /> Order again
    </button>
  );
}
