"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

import { ProductCard } from "@/components/menu/product-card";
import type { MenuCategory, MenuProduct } from "@/lib/menu/types";
import type { StoreAvailability } from "@/lib/store/availability";
import { cn } from "@/lib/utils";

// Used only for meals that have no category assigned yet (before migration 0009,
// or meals the admin hasn't categorised): guess from the meal's words.
function matchesCategoryByKeyword(product: MenuProduct, category: MenuCategory): boolean {
  const c = category.slug;
  const hay = [product.name, product.tagline, product.description, ...(product.tags ?? [])].join(" ").toLowerCase();
  if (c === "rice") return hay.includes("rice") || hay.includes("jollof");
  if (c === "local-meals") return ["banku", "fufu", "waakye", "kenkey", "tilapia", "acheke", "atti", "local"].some((w) => hay.includes(w));
  if (c === "chicken") return hay.includes("chicken") || hay.includes("wing");
  if (c === "sides") return ["side", "plantain", "fries", "salad"].some((w) => hay.includes(w));
  return hay.includes(category.name.toLowerCase());
}

function matchesCategory(product: MenuProduct, category: MenuCategory): boolean {
  if (product.categoryId) return product.categoryId === category.id;
  return matchesCategoryByKeyword(product, category);
}

function featuredFirst(products: MenuProduct[]): MenuProduct[] {
  return [...products].sort((a, b) => (a.isFeatured === b.isFeatured ? 0 : a.isFeatured ? -1 : 1));
}

export function MenuPageExperience({
  products,
  categories,
  store,
  initialQuery = "",
  initialCategory = "",
}: {
  products: MenuProduct[];
  categories: MenuCategory[];
  store: StoreAvailability;
  initialQuery?: string;
  initialCategory?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || "");
  const [pill, setPill] = useState<"all" | "popular" | "fastest">("all");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const filterKey = `${query.trim().toLowerCase()}|${category}|${pill}`;
  const showAll = expandedKey === filterKey;

  useEffect(() => {
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    const qs = params.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    const t = window.setTimeout(() => {
      router.replace(url, { scroll: false });
    }, 250);
    return () => window.clearTimeout(t);
  }, [query, category, pathname, router]);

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

  const qTrim = query.trim();
  const isDefaultView = !qTrim && !category && pill === "all";
  const activeLabel = pill === "all" ? "All" : pill === "popular" ? "Popular" : "Fastest";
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
          className="h-11 w-full rounded-full bg-gray-100 px-4 pl-11 pr-10 text-sm text-foreground placeholder:text-gray-500 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#A3E635]/50"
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
      <div className="mt-2 flex items-center justify-between gap-2 min-h-[1.25rem]" aria-live="polite">
        <p className="text-xs font-medium text-[#14532D]/80">
          {noExactMatch ? "No exact matches — showing recommended meals" : qTrim ? `${displayProducts.length} result${displayProducts.length === 1 ? "" : "s"}` : ""}
        </p>
        {showClear ? (
          <button
            type="button"
            onClick={() => { setQuery(""); setCategory(""); setPill("all"); }}
            className="text-xs font-semibold text-[#14532D] underline decoration-[#14532D]/30 underline-offset-2"
          >
            Clear
          </button>
        ) : null}
      </div>
      {/* Category selector */}
      <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        {categories.map((tab) => {
          const active = category === tab.slug;
          return (
            <div key={tab.id} className="flex min-w-[4.5rem] flex-1 flex-col items-center">
              <button
                type="button"
                onClick={() => setCategory(active ? "" : tab.slug)}
                aria-pressed={active}
                className={cn(
                  "relative flex w-full flex-col items-center justify-center rounded-2xl border bg-[#F4F6EE] px-1.5 py-3 text-center shadow-sm transition-all",
                  active
                    ? "border-[1.5px] border-[#14532D] shadow-md"
                    : "border-[#14532D]/10 hover:border-[#14532D]/20 hover:shadow-md",
                )}
              >
                <span className={cn("relative flex size-10 items-center justify-center overflow-hidden rounded-full", active ? "ring-2 ring-[#A3E635]/60" : "bg-white")}>
                  <Image src={tab.imageUrl} alt="" fill sizes="40px" className="object-cover" />
                </span>
                <span className="mt-1.5 whitespace-nowrap text-[13px] font-semibold text-gray-900">{tab.name}</span>
              </button>
              {active ? <span className="mt-1.5 h-1 w-14 rounded-full bg-[#A3E635]" /> : <span className="mt-1.5 h-1 w-14" />}
            </div>
          );
        })}
      </div>

      {/* Filter & sort pills */}
      <div className="mt-4 flex items-center gap-2.5 overflow-x-auto pb-0.5">
        <button
          type="button"
          onClick={() => setPill("all")}
          className={cn(
            "shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold",
            pill === "all" ? "bg-[#14532D] text-white" : "border border-gray-200 bg-white text-gray-900",
          )}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => setPill("popular")}
          className={cn(
            "shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold",
            pill === "popular" ? "bg-[#14532D] text-white" : "border border-gray-200 bg-white text-gray-900",
          )}
        >
          Popular
        </button>
        <button
          type="button"
          onClick={() => setPill("fastest")}
          disabled={!hasFastestData}
          className={cn(
            "shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40",
            pill === "fastest" ? "bg-[#14532D] text-white" : "border border-gray-200 bg-white text-gray-900",
          )}
        >
          Fastest
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-500">Showing: <span className="font-semibold text-[#14532D]">{activeLabel}</span></p>

      {/* Grid */}
      {displayProducts.length > 0 ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {displayProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                isStoreOpen={store.isOpen}
                priority={index < 2}
                variant="grid"
              />
            ))}
          </div>
          {canShowMore ? (
            <button
              type="button"
              onClick={() => setExpandedKey(filterKey)}
              className="mt-4 w-full rounded-full border border-[#14532D]/20 bg-white py-2.5 text-sm font-semibold text-[#14532D] hover:bg-[#F4F6EE]"
            >
              Show more meals
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
