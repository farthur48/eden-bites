import type { Metadata } from "next";

import { CartView } from "@/components/cart/cart-view";
import { Container } from "@/components/layout/container";
import { getMenuCategories } from "@/lib/data/categories";
import { getMenuProducts } from "@/lib/menu/catalog";
import { getAddOnSuggestions } from "@/lib/menu/suggestions";
import { getStoreAvailability } from "@/lib/store/availability";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your Eden Bites order before checkout.",
  robots: { index: false, follow: false },
};

// Drinks first, then sides, then extras: the add-ons people most often forget.
const SUGGESTION_ORDER = ["drinks", "sides", "extras"];

export default async function CartPage() {
  const [store, menu, categories] = await Promise.all([
    getStoreAvailability(),
    getMenuProducts(),
    getMenuCategories(),
  ]);

  const suggestions = getAddOnSuggestions(menu.products, categories, SUGGESTION_ORDER, { includeOthers: true });

  return (
    <section className="bg-white">
      <Container className="px-4 pt-2 pb-2 sm:px-6">
        <CartView store={store} suggestions={suggestions} />
      </Container>
    </section>
  );
}
