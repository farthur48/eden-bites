"use client";

import Image from "next/image";
import { Check, ShoppingBag } from "lucide-react";

import { createCartItem, makeCartItemKey } from "@/lib/cart/cart";
import { addToCart, useCart } from "@/lib/cart/store";
import type { MenuProduct } from "@/lib/menu/types";

function formatPrice(pesewas: number): string {
  const v = pesewas / 100;
  return `GH₵ ${Number.isInteger(v) ? v.toFixed(0) : v.toFixed(2)}`;
}

/** "Add a drink or side?" — one-tap add-ons on the cart page. */
export function CartSuggestions({ products }: { products: MenuProduct[] }) {
  const cart = useCart();
  if (!cart.ready || products.length === 0) return null;

  const plainKeysInCart = new Set(cart.items.filter((i) => i.options.length === 0).map((i) => i.key));
  // Items already in the cart move to the end, so fresh ideas come first.
  const shown = [...products]
    .sort((a, b) => {
      const ai = plainKeysInCart.has(makeCartItemKey(a.id, [])) ? 1 : 0;
      const bi = plainKeysInCart.has(makeCartItemKey(b.id, [])) ? 1 : 0;
      return ai - bi;
    })
    .slice(0, 10);

  return (
    <section className="mt-5" aria-labelledby="cart-suggestions-heading">
      <div className="flex items-baseline justify-between">
        <h2 id="cart-suggestions-heading" className="text-base font-extrabold text-gray-900">
          Add a drink or side?
        </h2>
        <p className="text-xs text-gray-500">One tap to add</p>
      </div>
      <ul className="-mx-4 mt-2.5 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {shown.map((product) => {
          const key = makeCartItemKey(product.id, []);
          const inCart = cart.items.find((i) => i.key === key)?.quantity ?? 0;
          return (
            <li key={product.id} className="w-[7.5rem] min-w-0 shrink-0 grow-0 basis-[7.5rem] snap-start">
              <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-1.5 shadow-sm">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-brand-sand">
                  <Image src={product.imageUrl} alt="" fill sizes="7.5rem" className="object-cover" />
                </div>
                <p className="mt-1.5 truncate px-0.5 text-xs font-bold text-gray-900" title={product.name}>{product.name}</p>
                <div className="mt-auto flex items-center justify-between px-0.5 pt-1">
                  <p className="text-xs font-extrabold text-brand-green">{formatPrice(product.pricePesewas)}</p>
                  <button
                    type="button"
                    onClick={() => addToCart(createCartItem(product, [], 1))}
                    aria-label={inCart > 0 ? `Add another ${product.name}, ${inCart} in cart` : `Add ${product.name} to cart`}
                    className="relative -mr-1 flex size-9 items-center justify-center rounded-full text-brand-green transition-transform active:scale-90 hover:text-brand-green"
                  >
                    <ShoppingBag className="size-5" strokeWidth={2} aria-hidden="true" />
                    {inCart > 0 ? (
                      <span className="absolute right-0 top-0.5 flex size-4 items-center justify-center rounded-full bg-brand-lime text-[9px] font-extrabold text-black" aria-hidden="true">
                        {inCart > 9 ? <Check className="size-2.5" strokeWidth={3} /> : inCart}
                      </span>
                    ) : null}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
