"use client";

import Image from "next/image";
import Link from "next/link";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Headset,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  getCartLineTotal,
  getCartSubtotal,
  MAX_CART_QUANTITY,
  type CartItem,
} from "@/lib/cart/cart";
import { clearCart, removeFromCart, updateCartQuantity, useCart } from "@/lib/cart/store";
import { formatGhs, formatOptionLabel } from "@/lib/format";
import type { MenuProduct } from "@/lib/menu/types";
import type { StoreAvailability } from "@/lib/store/availability";

import { CartSuggestions } from "./cart-suggestions";

/** "Add extras: Banku, 2× Kelewele" — one line per option group, in order. */
function getOptionLines(item: CartItem): string[] {
  const groups = new Map<string, string[]>();
  for (const o of item.options) {
    const list = groups.get(o.groupName) ?? [];
    list.push(formatOptionLabel(o.optionName, o.quantity));
    groups.set(o.groupName, list);
  }
  return [...groups].map(([group, names]) => `${group}: ${names.join(", ")}`);
}

function getCustomizationSummary(item: CartItem): string {
  const parts = item.options.map((o) => formatOptionLabel(o.optionName, o.quantity));
  return parts.length ? `(${parts.join(" + ")})` : "";
}

const PROMO_KEY = "eden-bites-promo:v1";

export function CartView({
  store,
  suggestions = [],
}: {
  store: StoreAvailability;
  suggestions?: MenuProduct[];
}) {
  const cart = useCart();
  const router = useRouter();
  const [promo, setPromo] = useState(() => (typeof window !== "undefined" ? sessionStorage.getItem(PROMO_KEY) ?? "" : ""));
  const [promoSaved, setPromoSaved] = useState(false);

  if (!cart.ready) {
    return (
      <div className="pb-24" aria-busy="true">
        <div className="mt-3 mb-4 flex items-center gap-2.5">
          <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100" />
          <div className="h-7 w-32 animate-pulse rounded bg-gray-100" />
        </div>
        <div className="space-y-3.5">
          {[0, 1].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-gray-100 bg-gray-50" />
          ))}
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="pb-24">
        <div className="mt-3 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-cream-warm"
              aria-label="Back"
            >
              <ChevronLeft className="size-5 text-gray-900" />
            </button>
            <h1 className="text-2xl font-extrabold text-gray-900 lg:text-3xl">Your Cart</h1>
          </div>
        </div>
        <EmptyState
          title="Your cart is empty"
          description="Add a meal from the menu to get started."
          action={<Link href="/menu" className={buttonStyles({ variant: "accent" })}>Browse menu</Link>}
        />
      </div>
    );
  }

  const subtotal = getCartSubtotal(cart.items);

  return (
    <div className="pb-4">
      <div className="mt-3 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-cream-warm"
            aria-label="Back"
          >
            <ChevronLeft className="size-5 text-gray-900" />
          </button>
          <h1 className="text-2xl font-extrabold text-gray-900 lg:text-3xl">Your Cart</h1>
        </div>
        <button
          type="button"
          onClick={() => clearCart()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-green"
        >
          <Trash2 className="size-3.5" aria-hidden="true" /> Clear Cart
        </button>
      </div>

      <div className="space-y-3.5">
        {cart.items.map((item) => {
          const optionLines = getOptionLines(item);
          return (
            <article
              key={item.key}
              className="relative flex gap-3.5 rounded-2xl border border-gray-100 bg-white p-3.5 shadow-sm"
            >
              <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-brand-sand md:h-24 md:w-24">
                <Image src={item.imageUrl} alt={item.imageAlt} fill sizes="(min-width: 768px) 6rem, 5rem" className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="min-w-0 pr-8 text-base font-bold text-gray-900">{item.productName}</h2>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label={`Remove ${item.productName}`}
                    className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-700"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="min-w-0">
                  {optionLines.map((line) => (
                    <p key={line} className="mt-1 text-xs leading-snug text-gray-600">{line}</p>
                  ))}
                  {item.specialInstructions ? (
                    <p className="mt-1 text-xs leading-snug text-gray-600">
                      <span className="font-semibold text-gray-700">Note:</span> {item.specialInstructions}
                    </p>
                  ) : null}
                </div>
                <div className="mt-2 flex w-full items-center justify-between gap-2">
                  <p className="text-lg font-extrabold text-brand-green">{formatGhs(getCartLineTotal(item))}</p>
                  <div className="flex shrink-0 items-center gap-3.5 rounded-full bg-gray-100 px-3 py-1 text-sm font-bold">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                      aria-label={`Decrease ${item.productName} quantity`}
                      disabled={item.quantity <= 1}
                      className="text-gray-900 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="min-w-3 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                      aria-label={`Increase ${item.productName} quantity`}
                      disabled={item.quantity >= MAX_CART_QUANTITY}
                      className="text-gray-900 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {store.isOpen ? <CartSuggestions products={suggestions} /> : null}

      <div className="mt-4 rounded-2xl bg-brand-cream-warm p-3.5">
        <div className="flex items-center gap-3">
          <Tag className="size-5 text-brand-green" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-gray-900">Promo code</p>
            <p className="text-xs text-gray-600">Enter a promo code to save on your order.</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <input
            value={promo}
            onChange={(e) => { setPromo(e.target.value.toUpperCase().slice(0, 40)); setPromoSaved(false); }}
            placeholder="Enter promo code"
            className="h-11 min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none focus:border-brand-green"
          />
          <button
            type="button"
            onClick={() => { try { sessionStorage.setItem(PROMO_KEY, promo.trim().toUpperCase()); } catch {} setPromoSaved(true); }}
            className="rounded-full border border-brand-green px-5 py-2 text-xs font-bold text-brand-green transition hover:bg-brand-green hover:text-white"
          >
            Apply
          </button>
        </div>
        {promoSaved ? <p className="mt-2 text-xs font-medium text-brand-green">Promo code saved for checkout.</p> : null}
      </div>

      <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-lg font-extrabold text-gray-900">Order Summary</h2>
        <div className="space-y-2 border-b border-gray-100 pb-3 text-sm">
          {cart.items.map((item) => {
            const summary = getCustomizationSummary(item);
            return (
              <div key={item.key} className="flex items-start justify-between gap-3">
                  <p className="text-gray-900">
                    {item.productName} {summary ? <span className="text-gray-500">{summary}</span> : null}
                    {item.specialInstructions ? <span className="block text-xs text-gray-500">Note: {item.specialInstructions}</span> : null}
                  </p>
                <p className="shrink-0 font-bold text-gray-900">{formatGhs(getCartLineTotal(item))}</p>
              </div>
            );
          })}
        </div>
        <div className="space-y-2 border-b border-gray-100 py-3 text-sm">
          <div className="flex items-center justify-between">
            <p className="font-bold text-gray-900">Subtotal</p>
            <p className="font-bold text-gray-900">{formatGhs(subtotal)}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1 text-gray-900">
              Delivery Fee <Info className="size-3.5 text-gray-500" aria-hidden="true" />
            </p>
            <p className="text-gray-500">To be confirmed</p>
          </div>
        </div>
        <div className="flex items-center justify-between pt-3">
          <p className="text-lg font-extrabold text-gray-900">Total</p>
          <p className="text-xl font-extrabold text-brand-green">{formatGhs(subtotal)}</p>
        </div>
        <p className="mt-2 rounded-xl bg-brand-cream-warm px-3 py-2 text-xs leading-relaxed text-gray-600">
          <span className="font-semibold text-gray-800">+ delivery fee.</span> It depends on where you are, and we&apos;ll confirm it with you before your food goes out. Pickup has no delivery fee.
        </p>

      </div>

      {store.isOpen ? (
        <Link
          href="/checkout"
          className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-brand-green py-4 text-base font-bold text-white shadow-md hover:bg-brand-green-hover"
        >
          <CreditCard className="size-5" aria-hidden="true" /> Proceed to Checkout <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      ) : (
        <span className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gray-300 py-4 text-base font-bold text-white">
          Orders paused
        </span>
      )}

      <div className="mt-3 mb-24 grid grid-cols-3 divide-x divide-gray-300 rounded-2xl bg-brand-cream-warm px-2 py-3 text-[11px] font-semibold text-gray-800">
        <div className="flex items-center justify-center gap-1.5 px-1 text-center">
          <ShieldCheck className="size-4 shrink-0 text-brand-green" aria-hidden="true" /> <span>Secure &amp; Reliable</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 px-1 text-center">
          <Truck className="size-4 shrink-0 text-brand-green" aria-hidden="true" /> <span>Fast Delivery</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 px-1 text-center">
          <Headset className="size-4 shrink-0 text-brand-green" aria-hidden="true" /> <span>24/7 Support</span>
        </div>
      </div>
    </div>
  );
}
