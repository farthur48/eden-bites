import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

import { getPublicEnv } from "@/lib/env";
import { menuProducts } from "@/lib/menu/fixture";
import { getSiteUrl } from "@/lib/site-url";
import type { Database } from "@/types/database";

// Rebuilt at most once an hour, so meals added or hidden in Admin > Menu
// show up here without a redeploy.
export const revalidate = 3600;

type MealEntry = { slug: string; updatedAt: Date | undefined };

/** Active meals, read as an anonymous visitor (RLS only exposes active ones). */
async function getMealEntries(): Promise<MealEntry[]> {
  const env = getPublicEnv();

  if (!env) {
    return menuProducts
      .filter((product) => product.isAvailable)
      .map((product) => ({ slug: product.slug, updatedAt: undefined }));
  }

  try {
    const supabase = createClient<Database>(env.url, env.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase
      .from("products")
      .select("slug, updated_at")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data) {
      return [];
    }

    return data
      .filter((row) => row.slug)
      .map((row) => ({
        slug: row.slug,
        updatedAt: row.updated_at ? new Date(row.updated_at) : undefined,
      }));
  } catch {
    // A database hiccup should never break the sitemap; list the main pages.
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const meals = await getMealEntries();

  const pages: MetadataRoute.Sitemap = [
    { url: new URL("/", siteUrl).toString(), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: new URL("/menu", siteUrl).toString(), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
  ];

  const mealPages: MetadataRoute.Sitemap = meals.map((meal) => ({
    url: new URL(`/menu/${encodeURIComponent(meal.slug)}`, siteUrl).toString(),
    lastModified: meal.updatedAt ?? now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    ...pages,
    ...mealPages,
    { url: new URL("/about", siteUrl).toString(), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: new URL("/contact", siteUrl).toString(), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: new URL("/credits", siteUrl).toString(), lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
