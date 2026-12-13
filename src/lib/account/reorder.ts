import type { LastOrderLine } from "@/lib/data/customer-orders";
import type { MenuProduct, SelectedMenuOption } from "@/lib/menu/types";

export type ReorderItem = {
  product: MenuProduct;
  options: SelectedMenuOption[];
  quantity: number;
  specialInstructions: string | null;
};

/**
 * Turns a past order back into cart items using today's menu and prices.
 * Items that are gone, unavailable, or whose required choice no longer exists
 * are left out (and counted), rather than guessed.
 */
export function buildReorder(lines: LastOrderLine[], products: MenuProduct[]) {
  const items: ReorderItem[] = [];
  let skipped = 0;

  for (const line of lines) {
    const product = products.find((p) => p.id === line.productId);
    if (!product || !product.isAvailable) {
      skipped += 1;
      continue;
    }

    const options: SelectedMenuOption[] = [];
    for (const saved of line.options) {
      const group = product.optionGroups.find((g) => g.options.some((o) => o.id === saved.optionId));
      const option = group?.options.find((o) => o.id === saved.optionId);
      if (!group || !option) continue;
      options.push({
        groupId: group.id,
        groupName: group.name,
        optionId: option.id,
        optionName: option.name,
        pricePesewas: option.pricePesewas,
        quantity: Math.max(1, Math.round(saved.quantity ?? 1)),
      });
    }

    const missingRequired = product.optionGroups.some(
      (g) => g.required && !options.some((o) => o.groupId === g.id),
    );
    if (missingRequired) {
      skipped += 1;
      continue;
    }

    items.push({ product, options, quantity: line.quantity, specialInstructions: line.specialInstructions });
  }

  return { items, skipped };
}
