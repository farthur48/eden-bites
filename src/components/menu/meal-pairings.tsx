"use client";

import Image from "next/image";
import { Minus, Plus, ShoppingBag } from "lucide-react";

import type { MenuProduct } from "@/lib/menu/types";
import { cn } from "@/lib/utils";

function formatPrice(pesewas: number): string {
  const v = pesewas / 100;
  return `GH₵ ${Number.isInteger(v) ? v.toFixed(0) : v.toFixed(2)}`;
}

export const MAX_PAIRING_QUANTITY = 10;

/**
 * "Add a drink or side?" on the meal page. Picks are counted into the meal's
 * Add to cart total and added together with the meal.
 */
export function MealPairings({
  products,
  counts,
  onChange,
}: {
  products: MenuProduct[];
  counts: Record<string, number>;
  onChange: (productId: string, next: number) => void;
}) {
  if (products.length === 0) return null;

  return (
    <section className="mt-6" aria-labelledby="meal-pairings-heading">
      <div className="flex items-baseline justify-between">
        <h2 id="meal-pairings-heading" className="text-base font-bold text-gray-900">
          Add a drink or side? <span className="font-medium text-gray-500">(Optional)</span>
        </h2>
      </div>
      <p className="mt-0.5 text-xs text-gray-500">Added to your cart with this meal.</p>
      <ul className="-mx-4 mt-2.5 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden">
        {products.map((product) => {
          const count = counts[product.id] ?? 0;
          return (
            <li key={product.id} className="w-[7.5rem] min-w-0 shrink-0 grow-0 basis-[7.5rem] snap-start">
              <div
                className={cn(
                  "flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-white p-1.5 shadow-sm transition-colors",
                  count > 0 ? "border-brand-green bg-brand-green-wash" : "border-gray-100",
                )}
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-brand-sand">
                  <Image src={product.imageUrl} alt="" fill sizes="7.5rem" className="object-cover" />
                </div>
                <p className="mt-1.5 truncate px-0.5 text-xs font-bold text-gray-900" title={product.name}>{product.name}</p>
                <div className="mt-auto flex min-h-9 items-center justify-between px-0.5 pt-1">
                  {count === 0 ? (
                    <>
                      <p className="text-xs font-extrabold text-brand-green">{formatPrice(product.pricePesewas)}</p>
                      <button
                        type="button"
                        onClick={() => onChange(product.id, 1)}
                        aria-label={`Add ${product.name}, ${formatPrice(product.pricePesewas)}`}
                        className="-mr-1 flex size-9 items-center justify-center rounded-full text-brand-green transition-transform active:scale-90 hover:text-brand-green"
                      >
                        <ShoppingBag className="size-5" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <div className="flex w-full items-center justify-between rounded-full bg-brand-green p-0.5 text-white">
                      <button
                        type="button"
                        onClick={() => onChange(product.id, count - 1)}
                        aria-label={count === 1 ? `Remove ${product.name}` : `Decrease ${product.name}`}
                        className="flex size-7 items-center justify-center rounded-full hover:bg-white/15"
                      >
                        <Minus className="size-3.5" strokeWidth={2.5} />
                      </button>
                      <span className="text-xs font-extrabold" aria-live="polite">{count}</span>
                      <button
                        type="button"
                        onClick={() => onChange(product.id, count + 1)}
                        disabled={count >= MAX_PAIRING_QUANTITY}
                        aria-label={`Increase ${product.name}`}
                        className="flex size-7 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-35"
                      >
                        <Plus className="size-3.5" strokeWidth={2.5} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
