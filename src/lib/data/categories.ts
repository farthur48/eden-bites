import "server-only";

import { cache } from "react";

import { hasPublicEnv } from "@/lib/env";
import { resolveImageUrl } from "@/lib/images";
import type { MenuCategory } from "@/lib/menu/types";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types/database";

/** Shown until the categories table exists (same categories as migrations 0011 and 0013). */
export const FALLBACK_CATEGORIES: MenuCategory[] = [
  { id: "specials", slug: "specials", name: "Specials", imageUrl: "/categories/specials.jpg" },
  { id: "sides", slug: "sides", name: "Sides", imageUrl: "/categories/sides-kelewele.jpg" },
  { id: "drinks", slug: "drinks", name: "Drinks", imageUrl: "/categories/drinks.svg" },
  { id: "extras", slug: "extras", name: "Extras", imageUrl: "/categories/extras.jpg" },
];

export type CategoryResult = {
  /** "missing" means the categories table does not exist yet (migration not run). */
  status: "ready" | "missing" | "error";
  categories: Category[];
};

function isMissingTable(code: string | undefined) {
  // 42P01 = undefined table (Postgres), PGRST205 = table not in schema cache (PostgREST)
  return code === "42P01" || code === "PGRST205";
}

async function fetchCategories(includeInactive: boolean): Promise<CategoryResult> {
  if (!hasPublicEnv()) return { status: "missing", categories: [] };
  try {
    const supabase = await createClient();
    let query = supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (!includeInactive) query = query.eq("is_active", true);
    const { data, error } = await query;
    if (error) {
      return { status: isMissingTable(error.code) ? "missing" : "error", categories: [] };
    }
    return { status: "ready", categories: data ?? [] };
  } catch {
    return { status: "error", categories: [] };
  }
}

export const getAdminCategories = cache(() => fetchCategories(true));

/** Active categories for the storefront, falling back to the launch set. */
export const getMenuCategories = cache(async (): Promise<MenuCategory[]> => {
  const result = await fetchCategories(false);
  if (result.status !== "ready") return FALLBACK_CATEGORIES;
  return result.categories.map(toMenuCategory);
});

export function toMenuCategory(category: Category): MenuCategory {
  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    imageUrl: resolveImageUrl(category.image_url),
  };
}

export type CategoryInput = {
  id?: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
};

export async function saveCategory(
  input: CategoryInput,
): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    const supabase = await createClient();
    const payload = {
      name: input.name,
      slug: input.slug,
      image_url: input.imageUrl,
      sort_order: input.sortOrder,
      is_active: input.isActive,
    };
    const { error } = input.id
      ? await supabase.from("categories").update(payload).eq("id", input.id)
      : await supabase.from("categories").insert(payload);
    if (error) {
      if (error.code === "23505") return { ok: false, message: "Another category already uses that name." };
      if (isMissingTable(error.code)) {
        return { ok: false, message: "Run migration 0009 in Supabase before managing categories." };
      }
      return { ok: false, message: "Could not save the category." };
    }
    return { ok: true };
  } catch {
    return { ok: false, message: "Could not save the category." };
  }
}

export async function deleteCategory(id: string): Promise<{ ok: boolean }> {
  try {
    const supabase = await createClient();
    // Meals in this category are kept; their category is cleared (on delete set null).
    const { error } = await supabase.from("categories").delete().eq("id", id);
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}
