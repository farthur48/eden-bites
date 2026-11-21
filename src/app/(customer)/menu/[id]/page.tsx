import { notFound } from "next/navigation";

import { MenuItemDetail } from "@/components/menu/menu-item-detail";
import { getMenuProducts } from "@/lib/menu/catalog";
import { getStoreAvailability } from "@/lib/store/availability";

export const dynamic = "force-dynamic";

export default async function MenuItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [menu, store] = await Promise.all([getMenuProducts(), getStoreAvailability()]);
  const decoded = decodeURIComponent(id).toLowerCase();
  const product = menu.products.find(
    (p) => p.slug.toLowerCase() === decoded || p.id.toLowerCase() === decoded,
  );
  if (!product) notFound();
  return <MenuItemDetail product={product} isStoreOpen={store.isOpen} />;
}
