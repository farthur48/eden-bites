"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Check, Clock3, Minus, Plus, UtensilsCrossed } from "lucide-react";

import { addToCart } from "@/lib/cart/store";
import { createCartItem, MAX_CART_QUANTITY } from "@/lib/cart/cart";
import { formatGhs } from "@/lib/format";
import { getSelectedOptions, MAX_OPTION_QUANTITY, optionAllowsQuantity } from "@/lib/menu";
import type { MenuOption, MenuOptionGroup, MenuProduct } from "@/lib/menu/types";
import { cn } from "@/lib/utils";

export function MenuItemDetail({
  product,
  isStoreOpen,
}: {
  product: MenuProduct;
  isStoreOpen: boolean;
}) {
  const [selections, setSelections] = useState<Record<string, string[]>>(() => getInitialSelections(product));
  const [optionQty, setOptionQty] = useState<Record<string, number>>({});
  const [qty, setQty] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Adding to the cart goes straight to /cart, so load it ahead of time.
    router.prefetch("/cart");
    return () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    };
  }, [router]);

  const selectedOptionIds = useMemo(() => Object.values(selections).flat(), [selections]);
  const selectedOptions = useMemo(
    () => getSelectedOptions(product, selectedOptionIds, optionQty),
    [product, selectedOptionIds, optionQty],
  );
  const optionsTotal = selectedOptions.reduce(
    (total, option) => total + option.pricePesewas * option.quantity,
    0,
  );
  const unit = product.pricePesewas + optionsTotal;
  const total = unit * qty;
  const missingRequired = product.optionGroups.some(
    (group) => group.required && (selections[group.id]?.length ?? 0) < group.minSelections,
  );

  function handleOptionChange(group: MenuOptionGroup, optionId: string, checked: boolean) {
    setSelections((current) => {
      const currentGroup = current[group.id] ?? [];
      if (group.selection === "single") {
        return { ...current, [group.id]: [optionId] };
      }
      if (checked) {
        if (currentGroup.length >= group.maxSelections) return current;
        return { ...current, [group.id]: [...currentGroup, optionId] };
      }
      return { ...current, [group.id]: currentGroup.filter((id) => id !== optionId) };
    });
  }

  /** Counter for a paid add-on: 0 removes it, 1+ selects it with that quantity. */
  function setAddOnQuantity(group: MenuOptionGroup, option: MenuOption, next: number) {
    const clamped = Math.max(0, Math.min(MAX_OPTION_QUANTITY, next));
    const isSelected = (selections[group.id] ?? []).includes(option.id);
    if (clamped > 0 && !isSelected) {
      if ((selections[group.id]?.length ?? 0) >= group.maxSelections) return;
      handleOptionChange(group, option.id, true);
    } else if (clamped === 0 && isSelected) {
      handleOptionChange(group, option.id, false);
    }
    setOptionQty((current) => ({ ...current, [option.id]: Math.max(1, clamped) }));
  }

  function handleAdd() {
    if (!isStoreOpen || !product.isAvailable || missingRequired) return;
    const addedCount = addToCart(createCartItem(product, selectedOptions, qty, specialInstructions));
    if (addedCount === 0) {
      setLimitNotice(`Your cart already has the maximum of ${MAX_CART_QUANTITY} of this item.`);
      return;
    }
    setAdded(true);
    setSpecialInstructions("");

    if (addedCount < qty) {
      // Only part fitted under the per-item limit: stay so the customer sees why.
      setLimitNotice(`Only ${addedCount} more could be added. The limit is ${MAX_CART_QUANTITY} per item.`);
    } else {
      setLimitNotice(null);
      router.push("/cart");
      return;
    }

    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="bg-white lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-2 lg:items-start lg:gap-12 lg:px-8 lg:py-10">
      <div className="lg:sticky lg:top-28">
      <div className="relative h-[280px] w-full bg-brand-sand lg:aspect-[4/3] lg:h-auto lg:overflow-hidden lg:rounded-3xl">
        <Image src={product.imageUrl} alt={product.imageAlt} fill priority sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
        <Link
          href="/menu"
          aria-label="Back to menu"
          className="absolute left-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100/80 text-gray-800 shadow-sm backdrop-blur-sm"
        >
          <ChevronLeft className="size-5" />
        </Link>
      </div>
      </div>

      <div className="px-4 pb-4 lg:px-0 lg:pb-0">
        <div className="mt-4 flex items-start justify-between gap-3 lg:mt-0">
          <h1 className="text-2xl font-extrabold text-gray-900 lg:text-3xl">{product.name}</h1>
          <p className="shrink-0 text-2xl font-extrabold text-[#15803D] lg:text-3xl">{formatGhs(product.pricePesewas)}</p>
        </div>
        {product.tagline || product.prepMinutes ? (
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-gray-700">
            {product.tagline ? <span>{product.tagline}</span> : null}
            {product.prepMinutes ? (
              <span className="inline-flex items-center gap-1 font-medium text-gray-500">
                <Clock3 className="size-3.5" aria-hidden="true" /> {product.prepMinutes} min
              </span>
            ) : null}
          </p>
        ) : null}
        <p className="mt-2 text-sm leading-6 text-gray-600">
          {product.description || "Freshly prepared with quality ingredients, served hot and full of flavor."}
        </p>

        {product.optionGroups.map((group, index) => {
          const groupSelections = selections[group.id] ?? [];
          const atLimit = group.selection === "multiple" && groupSelections.length >= group.maxSelections;
          return (
            <section key={group.id} className="mt-4">
              <h2 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-gray-900">
                {index === 0 ? <UtensilsCrossed className="size-3.5 text-[#14532D]" aria-hidden="true" /> : <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#14532D] text-white"><Plus className="size-2.5" strokeWidth={3} /></span>}
                {group.name}
                {!group.required ? <span className="font-medium text-gray-500">(Optional)</span> : null}
              </h2>
              {group.description ? <p className="mb-2 text-[11px] text-gray-600">{group.description}</p> : <div className="mb-2" />}
              <div className={cn("grid gap-2", group.selection === "single" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1")}>
                {group.options.map((option) => {
                  const active = groupSelections.includes(option.id);
                  const disabled = !active && group.selection === "multiple" && atLimit;
                  if (group.selection === "single") {
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleOptionChange(group, option.id, true)}
                        className={cn(
                          "flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-center transition-all",
                          active ? "border-[#14532D] bg-[#F5F7EE]" : "border-gray-200 bg-white",
                        )}
                      >
                        <span className={cn("text-[13px] font-bold leading-tight", active ? "text-[#14532D]" : "text-gray-900")}>{option.name}</span>
                        <span className={cn("mt-0.5 text-[11px] font-semibold", active ? "text-[#14532D]" : "text-gray-600")}>
                          {option.pricePesewas > 0 ? `+ ${formatGhs(option.pricePesewas)}` : "Included"}
                        </span>
                      </button>
                    );
                  }
                  if (optionAllowsQuantity(group, option)) {
                    const count = active ? (optionQty[option.id] ?? 1) : 0;
                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "flex min-h-11 items-center justify-between rounded-xl border bg-white px-3 py-2",
                          active ? "border-[#14532D] bg-[#F5F7EE]" : "border-gray-200",
                          disabled && "opacity-50",
                        )}
                      >
                        <span className="min-w-0 pr-3">
                          <span className="block text-[13px] font-bold text-gray-900">{option.name}</span>
                          {option.description ? <span className="mt-0.5 block text-[11px] text-gray-600">{option.description}</span> : null}
                          <span className={cn("mt-0.5 block text-[11px] font-semibold", active ? "text-[#14532D]" : "text-gray-600")}>
                            + {formatGhs(option.pricePesewas)}{count > 1 ? ` each · ${formatGhs(option.pricePesewas * count)}` : ""}
                          </span>
                        </span>
                        {count === 0 ? (
                          <button
                            type="button"
                            onClick={() => setAddOnQuantity(group, option, 1)}
                            disabled={disabled}
                            aria-label={`Add ${option.name}`}
                            className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#14532D] text-[#14532D] disabled:cursor-not-allowed"
                          >
                            <Plus className="size-4" />
                          </button>
                        ) : (
                          <div className="flex shrink-0 items-center gap-3 rounded-full bg-white px-2 py-1 shadow-sm ring-1 ring-[#14532D]/20">
                            <button
                              type="button"
                              onClick={() => setAddOnQuantity(group, option, count - 1)}
                              aria-label={count === 1 ? `Remove ${option.name}` : `Decrease ${option.name}`}
                              className="text-[#14532D]"
                            >
                              <Minus className="size-4" />
                            </button>
                            <span className="min-w-3 text-center text-sm font-bold text-gray-900" aria-live="polite">{count}</span>
                            <button
                              type="button"
                              onClick={() => setAddOnQuantity(group, option, count + 1)}
                              disabled={count >= MAX_OPTION_QUANTITY}
                              aria-label={`Increase ${option.name}`}
                              className="text-[#14532D] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <Plus className="size-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return (
                    <label
                      key={option.id}
                      className={cn(
                        "relative flex min-h-11 cursor-pointer items-center justify-between rounded-xl border bg-white px-3 py-2",
                        active ? "border-[#14532D] bg-[#F5F7EE]" : "border-gray-200",
                        disabled && "cursor-not-allowed opacity-50",
                      )}
                    >
                      <span className="min-w-0 pr-3">
                        <span className="block text-[13px] font-bold text-gray-900">{option.name}</span>
                        {option.description ? <span className="mt-0.5 block text-[11px] text-gray-600">{option.description}</span> : null}
                        <span className={cn("mt-0.5 block text-[11px] font-semibold", active ? "text-[#14532D]" : "text-gray-600")}>
                          {option.pricePesewas > 0 ? `+ ${formatGhs(option.pricePesewas)}` : "Included"}
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        checked={active}
                        disabled={disabled}
                        onChange={(e) => handleOptionChange(group, option.id, e.target.checked)}
                        className="size-4 rounded border-gray-300 text-[#14532D] focus:ring-[#14532D]"
                        aria-label={`Add ${option.name}`}
                      />
                    </label>
                  );
                })}
              </div>
            </section>
          );
        })}

        <section className="mt-6">
          <h2 className="mb-2 text-base font-bold text-gray-900">Special instructions <span className="font-medium text-gray-500">(Optional)</span></h2>
          <textarea
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value.slice(0, 300))}
            placeholder="e.g. No onions, extra spicy, sauce on the side"
            rows={3}
            className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-500 focus:border-[#14532D]"
          />
          <p className="mt-1 text-xs text-gray-500">{specialInstructions.length}/300</p>
        </section>

        <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 -mx-4 mt-6 border-t border-gray-100 bg-white/98 px-4 pb-3 pt-3 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:backdrop-blur-none">
          <div className="flex items-center gap-2 min-[360px]:gap-3">
            <div className="flex shrink-0 items-center gap-3 rounded-full bg-gray-100 px-3 py-2.5 min-[360px]:gap-4">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="text-gray-900 disabled:opacity-40"
                disabled={qty <= 1}
              >
                <Minus className="size-4" />
              </button>
              <span className="min-w-4 text-center text-sm font-bold text-gray-900">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(MAX_CART_QUANTITY, q + 1))}
                aria-label="Increase quantity"
                className="text-gray-900 disabled:opacity-40"
                disabled={qty >= MAX_CART_QUANTITY}
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={!isStoreOpen || !product.isAvailable || missingRequired}
              className={cn(
                "flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-semibold text-white min-[360px]:gap-3 min-[360px]:px-5 min-[360px]:text-base shadow-lg disabled:cursor-not-allowed disabled:opacity-50",
                added ? "bg-[#15803D]" : "bg-[#14532D] hover:bg-[#113E24]",
              )}
              aria-live="polite"
            >
              <span>{added ? "Added" : "Add to cart"}</span>
              <span className="text-sm font-bold text-white/90">{formatGhs(total)}</span>
            </button>
          </div>
          {!isStoreOpen ? (
            <p className="mt-2 text-center text-xs font-medium text-amber-800">The kitchen is currently closed. Ordering is paused.</p>
          ) : !product.isAvailable ? (
            <p className="mt-2 text-center text-xs font-medium text-amber-800">This item is currently unavailable.</p>
          ) : missingRequired ? (
            <p className="mt-2 text-center text-xs font-medium text-amber-800">Please select required options to continue.</p>
          ) : limitNotice ? (
            <p className="mt-2 text-center text-xs font-medium text-amber-800" aria-live="polite">{limitNotice}</p>
          ) : added ? (
            <p className="mt-2 text-center text-xs font-medium text-[#14532D]" aria-live="polite">Added to cart.</p>
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[#14532D]/10 bg-[#F5F7EE]/40 px-3 py-2 text-[11px] font-medium text-[#14532D]/75">
          <Check className="size-3.5" aria-hidden="true" />
          <span>Freshly prepared</span>
          <span className="text-[#14532D]/35" aria-hidden="true">•</span>
          <span>Fast delivery</span>
        </div>
      </div>
    </div>
  );
}

function getInitialSelections(product: MenuProduct): Record<string, string[]> {
  return product.optionGroups.reduce<Record<string, string[]>>((selections, group) => {
    if (group.selection === "single") {
      const defaultOption =
        (group.defaultOptionId && group.options.some((o) => o.id === group.defaultOptionId)
          ? group.defaultOptionId
          : group.options[0]?.id) ?? null;
      selections[group.id] = defaultOption ? [defaultOption] : [];
    } else {
      selections[group.id] = [];
    }
    return selections;
  }, {});
}
