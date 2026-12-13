import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { MenuPageExperience } from "@/components/menu/menu-page-experience";
import { getMenuCategories } from "@/lib/data/categories";
import { getMenuProducts } from "@/lib/menu/catalog";
import { getStoreAvailability } from "@/lib/store/availability";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Explore the Eden Bites menu and choose a freshly prepared meal for delivery or pickup.",
  alternates: { canonical: "/menu" },
  openGraph: {
    title: "Menu | Eden Bites",
    description:
      "Explore the Eden Bites menu and choose a freshly prepared meal for delivery or pickup.",
    url: "/menu",
  },
};

export const dynamic = "force-dynamic";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const [menu, store, categories] = await Promise.all([
    getMenuProducts(),
    getStoreAvailability(),
    getMenuCategories(),
  ]);

  return (
    <div className="bg-white">
      <section className="pb-[calc(5rem+env(safe-area-inset-bottom))] pt-3 lg:pb-8">
        <Container>
          <MenuPageExperience
            products={menu.products}
            categories={categories}
            store={store}
            initialQuery={params.q ?? ""}
            initialCategory={params.category ?? ""}
            initialSort={params.sort === "popular" || params.sort === "fastest" ? params.sort : "all"}
          />
        </Container>
      </section>
    </div>
  );
}
