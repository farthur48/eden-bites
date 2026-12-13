"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock3, Minus, Plus, ShoppingBag, Star } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import { createCartItem, makeCartItemKey, MAX_CART_QUANTITY } from "@/lib/cart/cart";
import { addToCart, updateCartQuantity, useCart } from "@/lib/cart/store";
import { formatGhs, formatGhsCompact, formatPrepRange } from "@/lib/format";
import { canQuickAdd } from "@/lib/menu";
import type { MenuProduct } from "@/lib/menu/types";
import { cn } from "@/lib/utils";

/**
 * Quantity of the plain (no extras, no note) version of a product in the cart,
 * with add/remove handlers. Customised versions are separate cart lines and
 * are managed from the item page or the cart.
 */
function useQuickAdd(product: MenuProduct) {
  const cart = useCart();
  const key = makeCartItemKey(product.id, []);
  const count = cart.items.find((item) => item.key === key)?.quantity ?? 0;

  return {
    ready: cart.ready,
    count,
    increment: () => addToCart(createCartItem(product, [], 1)),
    decrement: () => updateCartQuantity(key, count - 1),
  };
}

function QuickAddCounter({
  product,
  size,
}: {
  product: MenuProduct;
  size: "sm" | "md";
}) {
  const { count, increment, decrement } = useQuickAdd(product);
  const small = size === "sm";
  const button = small ? "size-8 rounded-full hover:bg-white/15" : "size-10 rounded-xl hover:bg-black/5";

  if (count === 0) return null;

  return (
    <div
      className={cn(
        "flex items-center justify-between",
        small
          ? "gap-0.5 rounded-full bg-brand-green p-0.5 text-white shadow-[0_6px_14px_-6px_rgba(20,83,45,0.7)]"
          : "w-full gap-2 rounded-2xl bg-brand-lime p-0.5 text-black",
      )}
    >
      <button
        type="button"
        onClick={decrement}
        aria-label={count === 1 ? `Remove ${product.name} from cart` : `Decrease ${product.name} quantity`}
        className={cn("flex items-center justify-center transition-colors", button)}
      >
        <Minus className={small ? "size-3.5" : "size-4"} strokeWidth={small ? 2.5 : 3} />
      </button>
      <span className="min-w-4 text-center text-sm font-extrabold" aria-live="polite">
        {count}
        <span className="sr-only"> in cart</span>
      </span>
      <button
        type="button"
        onClick={increment}
        disabled={count >= MAX_CART_QUANTITY}
        aria-label={`Increase ${product.name} quantity`}
        className={cn("flex items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-35", button)}
      >
        <Plus className={small ? "size-3.5" : "size-4"} strokeWidth={small ? 2.5 : 3} />
      </button>
    </div>
  );
}

const CARD_BUTTON =
  "-mr-1.5 flex h-11 w-10 items-center justify-center rounded-full transition-[color,transform] duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green";
const CARD_BUTTON_ON = "text-gray-900 hover:text-black";

function CardBagIcon() {
  return (
    <span className="flex flex-col items-center" aria-hidden="true">
      <ShoppingBag className="size-6" strokeWidth={2} />
      <span className="mt-[3px] h-[2px] w-4 rounded-full bg-current" />
      <span className="mt-[2px] h-[2px] w-2 rounded-full bg-current" />
    </span>
  );
}

export function ProductCard({
  product,
  isStoreOpen,
  priority = false,
  ctaLabel = "Customize & Order",
  compact = false,
  variant = "default",
  wide = false,
  categoryLabel,
}: {
  product: MenuProduct;
  isStoreOpen: boolean;
  priority?: boolean;
  ctaLabel?: string;
  compact?: boolean;
  variant?: "default" | "grid";
  /** Grid only: a full-width row card on phones, used for the specials. */
  wide?: boolean;
  /** Grid only: the item's category (e.g. "Drinks"), shown small above the name. */
  categoryLabel?: string;
}) {
  const available = isStoreOpen && product.isAvailable;
  const href = `/menu/${product.slug || product.id}`;
  const quick = useQuickAdd(product);
  // Before the cart has loaded in the browser, fall back to the plain link.
  const quickAdd = available && quick.ready && canQuickAdd(product);

  if (variant === "grid") {
    const addButton =
      quickAdd && quick.count > 0 ? (
        <QuickAddCounter product={product} size="sm" />
      ) : quickAdd ? (
        <button
          type="button"
          onClick={quick.increment}
          aria-label={`Add ${product.name} to cart`}
          className={cn(CARD_BUTTON, CARD_BUTTON_ON)}
        >
          <CardBagIcon />
        </button>
      ) : (
        <Link
          href={href}
          aria-label={available ? `View ${product.name}` : `${product.name} unavailable`}
          aria-disabled={!available}
          tabIndex={available ? 0 : -1}
          className={cn(CARD_BUTTON, available ? CARD_BUTTON_ON : "pointer-events-none text-gray-400")}
        >
          <CardBagIcon />
        </Link>
      );

    const badges = (
      <>
        {product.isFeatured && available ? (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-gold px-2 py-0.5 text-[10px] font-bold text-brand-gold-ink shadow-sm">
            <Star className="size-3 fill-white text-white" aria-hidden="true" />
            Popular
          </span>
        ) : null}
        {!product.isAvailable ? (
          <span className="absolute bottom-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-white">Sold out</span>
        ) : !isStoreOpen ? (
          <span className="absolute bottom-2 left-2 rounded-full bg-amber-100/95 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-amber-900">Paused</span>
        ) : null}
      </>
    );

    // Prep times are shown only on the specials (the wide cards), as a range.
    const prepTime =
      wide && product.prepMinutes > 0 ? (
        <p className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full bg-brand-gold-soft px-2 py-0.5 text-[11px] font-semibold text-brand-gold-ink">
          <Clock3 className="size-3 text-brand-gold-deep" strokeWidth={2.5} aria-hidden="true" />
          {formatPrepRange(product.prepMinutes)}
        </p>
      ) : null;

    if (wide) {
      return (
        <article className="col-span-2 flex gap-3 rounded-2xl border border-gray-100 bg-white p-2 shadow-sm md:col-span-1 md:flex-col md:gap-0">
          <Link href={href} className="block w-[42%] shrink-0 md:w-full" aria-label={`View ${product.name}`}>
            <div className="relative aspect-square overflow-hidden rounded-xl bg-brand-sand">
              <Image
                src={product.imageUrl}
                alt={product.imageAlt}
                fill
                priority={priority}
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 42vw"
                className={cn("object-cover", !available && "grayscale-[25%]")}
              />
              {badges}
            </div>
          </Link>
          <div className="flex min-w-0 flex-1 flex-col py-1 pr-1 md:mt-2 md:px-0.5 md:py-0">
            <Link href={href} className="block">
              <h3 className="text-base font-bold leading-snug text-gray-900">{product.name}</h3>
            </Link>
            <p className="mt-1 line-clamp-3 text-xs leading-[1.45] text-gray-500">{product.description}</p>
            {prepTime}
            <div className="mt-auto flex items-center justify-between gap-1 pt-2">
              <p className="whitespace-nowrap text-base font-extrabold text-gray-900">{formatGhsCompact(product.pricePesewas)}</p>
              {addButton}
            </div>
          </div>
        </article>
      );
    }

    return (
      <article className="flex flex-col rounded-2xl border border-gray-100 bg-white p-2 shadow-sm">
        <Link href={href} className="block" aria-label={`View ${product.name}`}>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-brand-sand">
            <Image
              src={product.imageUrl}
              alt={product.imageAlt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 45vw"
              className={cn("object-cover", !available && "grayscale-[25%]")}
            />
            {badges}
          </div>
        </Link>
        <div className="mt-2 flex flex-1 flex-col px-0.5">
          {categoryLabel ? (
            <p className="mb-1 w-fit rounded-full bg-brand-gold-soft px-1.5 py-px text-[10px] font-bold uppercase tracking-[0.08em] text-brand-gold-ink">
              {singularLabel(categoryLabel)}
            </p>
          ) : null}
          <Link href={href} className="block">
            <h3 className="line-clamp-2 text-sm font-bold leading-snug text-gray-900">{product.name}</h3>
          </Link>
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-[1.4] text-gray-500">{product.tagline}</p>
          {prepTime}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-1 gap-y-2 pt-1.5">
            <p className="whitespace-nowrap text-base font-extrabold tracking-tight text-gray-900 md:text-lg">{formatGhsCompact(product.pricePesewas)}</p>
            {addButton}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-[1.25rem] border border-border/80 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-30px_rgba(20,20,20,0.35)]">
      <Link href={href} className="relative block overflow-hidden bg-brand-sand" aria-label={`View ${product.name}`}>
        <div className={cn("relative", compact ? "aspect-[16/10]" : "aspect-[4/3]")}>
          <Image
            src={product.imageUrl}
            alt={product.imageAlt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className={cn("object-cover transition-transform duration-500 group-hover:scale-[1.03]", !available && "grayscale-[25%]")}
          />
        </div>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {!product.isAvailable ? (
            <span className="rounded-full bg-black/70 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-white">Sold out</span>
          ) : !isStoreOpen ? (
            <span className="rounded-full bg-amber-100/95 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-amber-900">Orders paused</span>
          ) : product.isFeatured ? (
            <span className="rounded-full bg-brand-gold px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-brand-gold-ink">Popular</span>
          ) : null}
        </div>
      </Link>

      <div className={cn("flex flex-1 flex-col", compact ? "p-4 sm:p-5" : "p-5 sm:p-6")}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link href={href} className="block">
              <h3 className={cn("font-display font-bold leading-tight tracking-[-0.02em] text-brand-green-deep", compact ? "text-lg sm:text-xl" : "text-xl sm:text-[1.35rem]")}>
                {product.name}
              </h3>
            </Link>
            {!compact && product.tagline ? <p className="mt-0.5 text-xs font-medium text-brand-green/60">{product.tagline}</p> : null}
          </div>
          <p className={cn("shrink-0 font-display font-extrabold tracking-tight text-brand-green-deep", compact ? "text-base sm:text-lg" : "text-lg")}>
            {formatGhs(product.pricePesewas)}
          </p>
        </div>

        <p className={cn("mt-2 text-sm leading-6 text-muted", compact ? "line-clamp-1" : "line-clamp-2")}>{product.description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.68rem] font-semibold text-brand-green/60">
          {!compact && product.serves ? <span className="rounded-full bg-brand-cream px-2 py-1">{product.serves}</span> : null}
          {!compact && (product.tags ?? []).slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-full bg-brand-cream px-2 py-1">{tag}</span>
          ))}
        </div>
        {!compact && product.allergenNote ? <p className="mt-2 line-clamp-1 text-[0.68rem] text-muted">{product.allergenNote}</p> : null}

        {quickAdd ? (
          quick.count > 0 ? (
            <div className="mt-4 sm:mt-5">
              <QuickAddCounter product={product} size="md" />
            </div>
          ) : (
            <button
              type="button"
              onClick={quick.increment}
              className={buttonStyles({ variant: "accent", size: compact ? "sm" : "md", className: "mt-4 w-full gap-2 sm:mt-5" })}
            >
              <ShoppingBag className="size-4" strokeWidth={2.5} aria-hidden="true" />
              Add to cart
            </button>
          )
        ) : available ? (
          <Link href={href} className={buttonStyles({ variant: "accent", size: compact ? "sm" : "md", className: "mt-4 w-full sm:mt-5" })}>
            {ctaLabel}
          </Link>
        ) : (
          <span className={buttonStyles({ variant: "outline", size: compact ? "sm" : "md", className: "mt-4 w-full cursor-not-allowed opacity-70 sm:mt-5" })}>
            {!isStoreOpen ? "Orders paused" : "Currently unavailable"}
          </span>
        )}
      </div>
    </article>
  );
}

/** "Drinks" -> "Drink", "Sides" -> "Side": the label sits on a single item. */
function singularLabel(name: string) {
  const trimmed = name.trim();
  return /[^s]s$/i.test(trimmed) ? trimmed.slice(0, -1) : trimmed;
}
