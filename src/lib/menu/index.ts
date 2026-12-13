import { menuProducts } from "@/lib/menu/fixture";
import type {
  MenuOption,
  MenuOptionGroup,
  MenuProduct,
  SelectedMenuOption,
} from "@/lib/menu/types";

/** Most of any single paid add-on a customer can put on one plate. */
export const MAX_OPTION_QUANTITY = 5;

/**
 * Only paid options in "pick several" groups (extras, add-ons) take a quantity.
 * Single-choice groups and free toggles stay one-per-plate, so free items
 * cannot be stacked.
 */
export function optionAllowsQuantity(
  group: Pick<MenuOptionGroup, "selection">,
  option: Pick<MenuOption, "pricePesewas">,
): boolean {
  return group.selection === "multiple" && option.pricePesewas > 0;
}

export function clampOptionQuantity(value: unknown): number {
  const number = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : 1;
  return Math.min(MAX_OPTION_QUANTITY, Math.max(1, number));
}

/**
 * Products that go straight into the cart from a menu card (with a − 1 +
 * counter): only simple items with no options at all, like a banku or a
 * sobolo. Anything with options, even optional extras, opens the meal page so
 * customers see the extras and the note box.
 */
export function canQuickAdd(product: MenuProduct): boolean {
  return product.optionGroups.length === 0;
}

export function getAvailableMenuProducts(): MenuProduct[] {
  return menuProducts.filter((product) => product.isAvailable);
}

export function getMenuProductById(id: string): MenuProduct | undefined {
  return menuProducts.find((product) => product.id === id);
}

export function findMenuOption(
  group: MenuOptionGroup,
  optionId: string,
): MenuOption | undefined {
  return group.options.find((option) => option.id === optionId);
}

export function getSelectedOptions(
  product: MenuProduct,
  selectedOptionIds: string[],
  optionQuantities: Record<string, number> = {},
): SelectedMenuOption[] {
  const selected = new Set(selectedOptionIds);

  return product.optionGroups.flatMap((group) =>
    group.options
      .filter((option) => selected.has(option.id))
      .map((option) => ({
        groupId: group.id,
        groupName: group.name,
        optionId: option.id,
        optionName: option.name,
        pricePesewas: option.pricePesewas,
        quantity: optionAllowsQuantity(group, option)
          ? clampOptionQuantity(optionQuantities[option.id] ?? 1)
          : 1,
      })),
  );
}

export function getSelectedOptionIdsForGroup(
  product: MenuProduct,
  selectedOptionIds: string[],
  groupId: string,
): string[] {
  const group = product.optionGroups.find((item) => item.id === groupId);

  if (!group) {
    return [];
  }

  const selected = new Set(selectedOptionIds);
  return group.options
    .filter((option) => selected.has(option.id))
    .map((option) => option.id);
}

export function getProductOptionSummary(
  product: MenuProduct,
  selectedOptionIds: string[],
): string {
  return getSelectedOptions(product, selectedOptionIds)
    .map((option) => option.optionName)
    .join(" · ");
}
