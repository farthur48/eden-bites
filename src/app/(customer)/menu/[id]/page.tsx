import { notFound } from "next/navigation";

import { MenuItemDetail } from "@/components/menu/menu-item-detail";
import { getMenuCategories } from "@/lib/data/categories";
import { getMenuProducts } from "@/lib/menu/catalog";
import { getAddOnSuggestions } from "@/lib/menu/suggestions";
import { getStoreAvailability } from "@/lib/store/availability";

export const dynamic = "force-dynamic";

export default async function MenuItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [menu, store, categories] = await Promise.all([
    getMenuProducts(),
    getStoreAvailability(),
    getMenuCategories(),
  ]);
  const decoded = decodeURIComponent(id).toLowerCase();
  const product = menu.products.find(
    (p) => p.slug.toLowerCase() === decoded || p.id.toLowerCase() === decoded,
  );
  if (!product) notFound();
  // Drinks and sides are offered further down the page as their own items.
  const pairings = getAddOnSuggestions(menu.products, categories, ["drinks", "sides"]).filter(
    (p) => p.id !== product.id,
  );
  const specialsId = categories.find((c) => c.slug === "specials")?.id ?? null;
  const isSpecial = specialsId ? product.categoryId === specialsId : product.optionGroups.length > 0;
  return (
    <MenuItemDetail
      product={product}
      isStoreOpen={store.isOpen}
      pairings={pairings}
      isSpecial={isSpecial}
    />
  );
}
