import { canQuickAdd } from "@/lib/menu";
import type { MenuCategory, MenuProduct } from "@/lib/menu/types";

/**
 * One-tap add-ons (no options) from the given categories, in that category
 * order and then menu order. Used for the "Add a drink or side?" strips.
 */
export function getAddOnSuggestions(
  products: MenuProduct[],
  categories: MenuCategory[],
  categorySlugs: string[],
  { includeOthers = false }: { includeOthers?: boolean } = {},
): MenuProduct[] {
  const rank = (categoryId: string | null) => {
    const slug = categories.find((c) => c.id === categoryId)?.slug ?? "";
    const i = categorySlugs.indexOf(slug);
    return i === -1 ? categorySlugs.length : i;
  };
  return products
    .filter((p) => p.isAvailable && canQuickAdd(p))
    .filter((p) => includeOthers || rank(p.categoryId) < categorySlugs.length)
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p.categoryId) - rank(b.p.categoryId) || a.i - b.i)
    .map(({ p }) => p);
}
