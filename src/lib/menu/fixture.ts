import type { MenuOptionGroup, MenuProduct } from "@/lib/menu/types";

/**
 * The Eden's Bite menu, used when Supabase is not configured.
 * The live menu comes from Supabase (seeded by migration 0011) and is edited
 * in Admin > Menu. Keep the two in step if the menu flyer changes.
 */

const FISH_NOTE =
  "Contains fish and egg. Prepared in a kitchen that also handles other allergens; ask us if you have a food allergy.";

const extrasGroup: MenuOptionGroup = {
  id: "extras",
  name: "Add extras",
  description: "Optional. Added to the same plate.",
  required: false,
  selection: "multiple",
  minSelections: 0,
  maxSelections: 10,
  options: [
    { id: "extra-banku", name: "Banku", description: "One more soft banku ball.", pricePesewas: 500 },
    { id: "extra-salad", name: "Salad", description: "Fresh side salad.", pricePesewas: 500 },
    { id: "extra-kelewele", name: "Kelewele", description: "Spiced fried ripe plantain.", pricePesewas: 500 },
    { id: "extra-egg", name: "Egg", description: "One boiled egg.", pricePesewas: 500 },
    { id: "extra-sausage", name: "Sausage", description: "Grilled sausage.", pricePesewas: 500 },
    { id: "extra-pear", name: "Pear (avocado)", description: "Fresh ripe avocado.", pricePesewas: 500 },
    { id: "extra-sobolo", name: "Sobolo", description: "Chilled hibiscus drink.", pricePesewas: 2000 },
    { id: "extra-sobolo-infused", name: "Sobolo (infused)", description: "Our house-infused sobolo.", pricePesewas: 2500 },
    { id: "extra-tilapia-small", name: "Tilapia (small)", description: "An extra small whole tilapia.", pricePesewas: 5000 },
    { id: "extra-tilapia-large", name: "Tilapia (large)", description: "An extra large whole tilapia.", pricePesewas: 6000 },
  ],
};

const sausageOrEggGroup: MenuOptionGroup = {
  id: "sausage-or-egg",
  name: "Sausage or egg",
  description: "Choose one, included in the price.",
  required: true,
  selection: "single",
  minSelections: 1,
  maxSelections: 1,
  defaultOptionId: "choice-sausage",
  options: [
    { id: "choice-sausage", name: "Sausage", pricePesewas: 0 },
    { id: "choice-egg", name: "Egg", pricePesewas: 0 },
  ],
};

function special(
  product: Omit<MenuProduct, "isAvailable" | "categoryId" | "allergenNote">,
): MenuProduct {
  return { ...product, isAvailable: true, categoryId: "specials", allergenNote: FISH_NOTE };
}

function extra(
  product: Pick<MenuProduct, "id" | "name" | "tagline" | "description" | "pricePesewas"> &
    Partial<Pick<MenuProduct, "serves" | "prepMinutes" | "tags" | "allergenNote" | "categoryId">>,
): MenuProduct {
  return {
    slug: product.id,
    imageUrl: "/menu/placeholder.svg",
    imageAlt: `${product.name} from Eden's Bite`,
    isFeatured: false,
    isAvailable: true,
    serves: "1",
    prepMinutes: 10,
    tags: ["Extra"],
    allergenNote: "Please contact the kitchen if you have a food allergy.",
    categoryId: "extras",
    optionGroups: [],
    ...product,
  };
}

export const menuProducts: MenuProduct[] = [
  special({
    id: "edens-classic",
    slug: "edens-classic",
    name: "Eden's Classic",
    tagline: "2 banku and 1 tilapia.",
    description:
      "The plate that started it all: two soft, tangy balls of banku with a whole tilapia, topped with onions and peppers and served with fresh pepper sauce.",
    pricePesewas: 7000,
    imageUrl: "/menu/edens-classic.jpg",
    imageAlt: "Eden's Classic: whole tilapia with onions and peppers, two banku and pepper sauce",
    isFeatured: true,
    prepMinutes: 25,
    serves: "1",
    tags: ["2 Banku", "1 Tilapia"],
    optionGroups: [extrasGroup],
  }),
  special({
    id: "royal-pack",
    slug: "royal-pack",
    name: "Royal Pack",
    tagline: "2 banku, 1 tilapia, sausage or egg, kelewele.",
    description:
      "Our classic banku and tilapia, made royal with your choice of sausage or egg and a side of spiced kelewele.",
    pricePesewas: 8000,
    imageUrl: "/menu/royal-pack.jpg",
    imageAlt: "Royal Pack: tilapia, two banku, sausage, kelewele and pepper sauce",
    isFeatured: false,
    prepMinutes: 25,
    serves: "1",
    tags: ["2 Banku", "1 Tilapia", "Sausage/Egg", "Kelewele"],
    optionGroups: [sausageOrEggGroup, extrasGroup],
  }),
  special({
    id: "big-bite-combo",
    slug: "big-bite-combo",
    name: "Big Bite Combo",
    tagline: "2 banku, large tilapia, sausage or egg, kelewele, pear.",
    description:
      "For a proper appetite: two banku with a large tilapia, your choice of sausage or egg, kelewele and fresh pear (avocado).",
    pricePesewas: 10000,
    imageUrl: "/menu/big-bite-combo.jpg",
    imageAlt: "Big Bite Combo: large tilapia, two banku, sausages, kelewele and avocado",
    isFeatured: false,
    prepMinutes: 30,
    serves: "1–2",
    tags: ["2 Banku", "Large Tilapia", "Sausage/Egg", "Kelewele", "Pear"],
    optionGroups: [sausageOrEggGroup, extrasGroup],
  }),
  special({
    id: "street-vibes",
    slug: "street-vibes",
    name: "Street Vibes",
    tagline: "4 banku, 2 large tilapia, sausage, egg, kelewele, pear, sobolo.",
    description:
      "The full spread for sharing: four banku, two large tilapia, sausage, egg, kelewele, fresh pear (avocado) and a bottle of sobolo.",
    pricePesewas: 20000,
    imageUrl: "/menu/street-vibes.jpg",
    imageAlt: "Street Vibes: tilapia, four banku, sausages, kelewele and avocado",
    isFeatured: false,
    prepMinutes: 35,
    serves: "2–3",
    tags: ["4 Banku", "2 Large Tilapia", "Sausage", "Egg", "Kelewele", "Pear", "Sobolo"],
    optionGroups: [extrasGroup],
  }),
  extra({ id: "extra-banku", name: "Banku", tagline: "One soft, tangy banku ball.", description: "One soft, tangy ball of banku, made fresh.", pricePesewas: 500, prepMinutes: 15 }),
  extra({ id: "extra-salad", categoryId: "sides", name: "Salad", tagline: "Fresh side salad.", description: "A fresh side salad to go with your plate.", pricePesewas: 500 }),
  extra({ id: "extra-kelewele", categoryId: "sides", name: "Kelewele", tagline: "Spiced fried ripe plantain.", description: "Ripe plantain, spiced and fried until golden.", pricePesewas: 500, prepMinutes: 15 }),
  extra({ id: "extra-egg", name: "Egg", tagline: "One boiled egg.", description: "One boiled egg.", pricePesewas: 500, allergenNote: "Contains egg." }),
  extra({ id: "extra-sausage", name: "Sausage", tagline: "Grilled sausage.", description: "A grilled sausage on the side.", pricePesewas: 500 }),
  extra({ id: "extra-pear", categoryId: "sides", name: "Pear (avocado)", tagline: "Fresh ripe avocado.", description: "Fresh, ripe pear (avocado), sliced.", pricePesewas: 500, prepMinutes: 5 }),
  extra({ id: "sobolo", categoryId: "drinks", name: "Sobolo", tagline: "Chilled hibiscus drink.", description: "Our chilled sobolo, the classic Ghanaian hibiscus drink.", pricePesewas: 2000, prepMinutes: 5, tags: ["Drink"] }),
  extra({ id: "sobolo-infused", categoryId: "drinks", name: "Sobolo (infused)", tagline: "Our house-infused sobolo.", description: "Our chilled sobolo with the house infusion.", pricePesewas: 2500, prepMinutes: 5, tags: ["Drink"] }),
  extra({ id: "tilapia-small", name: "Tilapia (small)", tagline: "A small whole tilapia.", description: "A small whole tilapia, topped with onions and peppers.", pricePesewas: 5000, prepMinutes: 25, allergenNote: "Contains fish." }),
  extra({ id: "tilapia-large", name: "Tilapia (large)", tagline: "A large whole tilapia.", description: "A large whole tilapia, topped with onions and peppers.", pricePesewas: 6000, prepMinutes: 25, serves: "1–2", allergenNote: "Contains fish." }),
];
