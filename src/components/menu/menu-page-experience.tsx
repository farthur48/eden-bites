"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpDown, Check, Search, X } from "lucide-react";

import { ProductCard } from "@/components/menu/product-card";
import type { MenuCategory, MenuProduct } from "@/lib/menu/types";
import type { StoreAvailability } from "@/lib/store/availability";
import { cn } from "@/lib/utils";

// Used only for meals that have no category assigned yet (before migration 0009,
// or meals the admin hasn't categorised): guess from the meal's words.
function matchesCategoryByKeyword(product: MenuProduct, category: MenuCategory): boolean {
  const c = category.slug;
  const hay = [product.name, product.tagline, product.description, ...(product.tags ?? [])].join(" ").toLowerCase();
  if (c === "specials") return product.optionGroups.length > 0 && hay.includes("banku") && hay.includes("tilapia");
  if (c === "sides") return ["kelewele", "salad", "avocado", "side"].some((w) => hay.includes(w));
  if (c === "drinks") return ["sobolo", "drink"].some((w) => hay.includes(w));
  if (c === "extras") return hay.includes("extra");
  return hay.includes(category.name.toLowerCase());
}

function matchesCategory(product: MenuProduct, category: MenuCategory): boolean {
  if (product.categoryId) return product.categoryId === category.id;
  return matchesCategoryByKeyword(product, category);
}

const CATEGORY_PILL =
  "inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border text-[13px] font-semibold transition-colors";
const CATEGORY_PILL_ON = "border-brand-green bg-brand-green text-white";
const CATEGORY_PILL_OFF = "border-gray-200 bg-white text-gray-900 hover:border-brand-green/30";

const SORT_LABELS = { all: "Recommended", popular: "Popular first", fastest: "Fastest first" } as const;

function featuredFirst(products: MenuProduct[]): MenuProduct[] {
  return [...products].sort((a, b) => (a.isFeatured === b.isFeatured ? 0 : a.isFeatured ? -1 : 1));
}

export function MenuPageExperience({
  products,
  categories,
  store,
  initialQuery = "",
  initialCategory = "",
  initialSort = "all",
}: {
  products: MenuProduct[];
  categories: MenuCategory[];
  store: StoreAvailability;
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: "all" | "popular" | "fastest";
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || "");
  const [pill, setPill] = useState<"all" | "popular" | "fastest">(initialSort);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [sortOpen, setSortOpen] = useState(false);

  // A light fade on the right of the category row shows there's more to scroll to.
  const pillRow = useRef<HTMLDivElement>(null);
  const [pillMoreRight, setPillMoreRight] = useState(false);
  const updatePillEdges = useCallback(() => {
    const el = pillRow.current;
    if (!el) return;
    setPillMoreRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);
  useEffect(() => {
    const el = pillRow.current;
    if (!el) return;
    updatePillEdges();
    const observer = new ResizeObserver(updatePillEdges);
    observer.observe(el);
    // A one-time nudge so people notice the row scrolls (skipped for reduced motion).
    let timer: ReturnType<typeof setTimeout> | undefined;
    const canNudge =
      el.scrollWidth > el.clientWidth + 4 &&
      el.scrollLeft === 0 &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (canNudge) {
      timer = setTimeout(() => {
        el.scrollTo({ left: 56, behavior: "smooth" });
        timer = setTimeout(() => el.scrollTo({ left: 0, behavior: "smooth" }), 550);
      }, 700);
    }
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [updatePillEdges]);

  const filterKey = `${query.trim().toLowerCase()}|${category}|${pill}`;
  const showAll = expandedKey === filterKey;

  useEffect(() => {
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (pill !== "all") params.set("sort", pill);
    const qs = params.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    const t = window.setTimeout(() => {
      // Keep the address shareable without re-rendering the page on the server
      // (a server round trip per tap could land late and undo newer choices).
      window.history.replaceState(window.history.state, "", url);
    }, 250);
    return () => window.clearTimeout(t);
  }, [query, category, pill, pathname]);

  const hasFastestData = useMemo(() => products.some((p) => (p.prepMinutes ?? 0) > 0), [products]);

  const { displayProducts, totalCount, noExactMatch } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const isDefaultView = !q && !category && pill === "all";
    let base: MenuProduct[];
    let noExactMatch = false;
    if (isDefaultView) {
      base = featuredFirst(products);
    } else {
      const activeCategory = categories.find((c) => c.slug === category);
      base = products.filter((p) => (activeCategory ? matchesCategory(p, activeCategory) : true));
      if (q) {
        const matched = base.filter((p) =>
          [p.name, p.description, p.tagline, ...(p.tags ?? [])].join(" ").toLowerCase().includes(q),
        );
        if (matched.length === 0) {
          noExactMatch = true;
          base = products.length > 0 ? [...products] : [];
        } else {
          base = matched;
        }
      } else if (base.length === 0 && category) {
        base = [...products];
      }
      if (pill === "popular") base = featuredFirst(base);
      if (pill === "fastest") base = [...base].sort((a, b) => (a.prepMinutes || 999) - (b.prepMinutes || 999));
      if (!showAll) base = base.slice(0, 6);
    }
    return { displayProducts: base, totalCount: base.length, noExactMatch };
  }, [products, categories, query, category, pill, showAll]);

  // Specials show as wide cards. Keep them together at the top so the
  // two-per-row cards below never leave gaps (except when sorting by speed).
  const specialsId = categories.find((c) => c.slug === "specials")?.id ?? null;
  const categoryNames = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const isWide = (p: MenuProduct) =>
    specialsId ? p.categoryId === specialsId : p.optionGroups.length > 0;
  const orderedProducts =
    pill === "fastest"
      ? displayProducts
      : [...displayProducts.filter(isWide), ...displayProducts.filter((p) => !isWide(p))];

  const qTrim = query.trim();
  const isDefaultView = !qTrim && !category && pill === "all";
  const showClear = qTrim || category || pill !== "all" || noExactMatch;
  const canShowMore = !isDefaultView && !showAll && totalCount >= 6;

  return (
    <div className="pb-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-gray-500 transition-colors" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for meals..."
          autoComplete="off"
          enterKeyHint="search"
          className="h-11 w-full rounded-full bg-gray-100 px-4 pl-11 pr-10 text-sm text-foreground placeholder:text-gray-500 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-lime/50"
          aria-label="Search for meals"
        />
        {qTrim ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex size-7 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-800"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <div className={cn("flex items-center justify-between gap-2", qTrim || showClear ? "mt-2 min-h-[1.25rem]" : "h-0 overflow-hidden")} aria-live="polite">
        <p className="text-xs font-medium text-brand-green/80">
          {noExactMatch ? "No exact matches — showing recommended meals" : qTrim ? `${displayProducts.length} result${displayProducts.length === 1 ? "" : "s"}` : ""}
        </p>
        {showClear ? (
          <button
            type="button"
            onClick={() => { setQuery(""); setCategory(""); setPill("all"); }}
            className="text-xs font-semibold text-brand-green underline decoration-brand-green/30 underline-offset-2"
          >
            Clear
          </button>
        ) : null}
      </div>
      {/* Categories (one scrolling row) + sort */}
      <div className="mt-3 flex items-center gap-2">
        <div className="relative -ml-4 min-w-0 flex-1 sm:ml-0">
        <div
          ref={pillRow}
          onScroll={updatePillEdges}
          className="flex gap-2 overflow-x-auto py-1 pl-4 pr-6 [scrollbar-width:none] sm:pl-0 [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            onClick={() => setCategory("")}
            aria-pressed={!category}
            className={cn(CATEGORY_PILL, !category ? CATEGORY_PILL_ON : CATEGORY_PILL_OFF, "px-4")}
          >
            All
          </button>
          {categories.map((tab) => {
            const active = category === tab.slug;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(active ? "" : tab.slug)}
                aria-pressed={active}
                className={cn(CATEGORY_PILL, active ? CATEGORY_PILL_ON : CATEGORY_PILL_OFF, "pl-1 pr-3.5")}
              >
                <span className={cn("relative size-7 shrink-0 overflow-hidden rounded-full", active ? "ring-2 ring-white/70" : "bg-brand-cream-warm")}>
                  <Image src={tab.imageUrl} alt="" fill sizes="28px" className="object-cover" />
                </span>
                {tab.name}
              </button>
            );
          })}
        </div>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white/85 to-transparent transition-opacity duration-200",
              pillMoreRight ? "opacity-100" : "opacity-0",
            )}
          />
        </div>

        <span aria-hidden="true" className="h-7 w-px shrink-0 bg-gray-200" />

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setSortOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={sortOpen}
            aria-label={`Sort: ${SORT_LABELS[pill]}`}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition-colors",
              pill === "all" ? "border-gray-200 bg-white text-gray-900 hover:border-brand-green/30" : "border-brand-green bg-brand-green-wash text-brand-green",
            )}
          >
            <ArrowUpDown className="size-4" aria-hidden="true" />
            {pill === "all" ? "Sort" : SORT_LABELS[pill]}
          </button>
          {sortOpen ? (
            <>
              <button type="button" aria-label="Close sort menu" className="fixed inset-0 z-30 cursor-default" onClick={() => setSortOpen(false)} />
              <div role="menu" className="absolute right-0 top-full z-40 mt-2 w-48 overflow-hidden rounded-2xl border border-gray-100 bg-white p-1 shadow-lg">
                {(["all", "popular", "fastest"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="menuitemradio"
                    aria-checked={pill === key}
                    disabled={key === "fastest" && !hasFastestData}
                    onClick={() => { setPill(key); setSortOpen(false); }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-gray-900 hover:bg-brand-green-wash disabled:opacity-40"
                  >
                    {SORT_LABELS[key]}
                    {pill === key ? <Check className="size-4 text-brand-green" aria-hidden="true" /> : null}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Grid */}
      {displayProducts.length > 0 ? (
        <>
          <div className="mt-4 grid grid-flow-row-dense grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {orderedProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                isStoreOpen={store.isOpen}
                priority={index < 2}
                variant="grid"
                wide={isWide(product)}
                categoryLabel={categoryNames.get(product.categoryId ?? "")}
              />
            ))}
          </div>
          {canShowMore ? (
            <button
              type="button"
              onClick={() => setExpandedKey(filterKey)}
              className="mt-4 w-full rounded-full border border-brand-green/20 bg-white py-2.5 text-sm font-semibold text-brand-green hover:bg-brand-cream-warm"
            >
              Show more meals
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
