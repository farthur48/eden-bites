import type { Metadata } from "next";

import { CategoryForm } from "@/components/admin/category-form";
import { EmptyState } from "@/components/ui/empty-state";
import { getAdminCategories } from "@/lib/data/categories";
import { getAdminMenuProducts } from "@/lib/data/menu-admin";
import { hasPublicEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Categories",
  robots: { index: false, follow: false },
};

const savedMessages: Record<string, string> = {
  created: "Category added.",
  updated: "Category saved.",
  deleted: "Category deleted.",
};

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, result, menu] = await Promise.all([
    searchParams,
    getAdminCategories(),
    getAdminMenuProducts(),
  ]);

  if (!hasPublicEnv()) {
    return (
      <EmptyState
        eyebrow="Database"
        title="Connect Supabase to manage categories"
        description="Add Supabase credentials and apply migrations first."
      />
    );
  }

  const mealCounts = new Map<string, number>();
  for (const product of menu.products) {
    if (product.category_id) mealCounts.set(product.category_id, (mealCounts.get(product.category_id) ?? 0) + 1);
  }
  const uncategorised = menu.products.filter((p) => !p.category_id).length;
  const nextSortOrder = (result.categories.at(-1)?.sort_order ?? 0) + 10;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-brand-green-deep">
          Categories
        </h1>
        <p className="mt-1 text-sm text-muted">
          The round picture buttons on the homepage and menu. Choose each meal&apos;s category when you edit the meal.
        </p>
      </div>

      {saved && savedMessages[saved] ? (
        <p className="rounded-xl border border-brand-green/20 bg-brand-green-wash px-4 py-3 text-sm font-medium text-brand-green">
          {savedMessages[saved]}
        </p>
      ) : saved === "error" ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          That action could not be completed.
        </p>
      ) : null}

      {result.status === "missing" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p className="font-semibold">One-time setup needed</p>
          <p className="mt-1">
            Run <code className="rounded bg-white/70 px-1">supabase/migrations/0009_categories_and_site_content.sql</code>{" "}
            and then <code className="rounded bg-white/70 px-1">0011_eden_specials_menu.sql</code> in the Supabase SQL
            editor. The Specials and Extras categories will be added automatically and become editable here.
          </p>
        </div>
      ) : result.status === "error" ? (
        <EmptyState eyebrow="Categories" title="Categories unavailable" description="Could not load categories. Try again shortly." />
      ) : (
        <>
          <section className="rounded-brand border border-brand-green/10 bg-brand-white p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold text-brand-green">Add a category</h2>
            <div className="mt-4">
              <CategoryForm nextSortOrder={nextSortOrder} />
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-brand-green">
                Your categories ({result.categories.length})
              </h2>
              {uncategorised > 0 ? (
                <p className="text-xs text-muted">
                  {uncategorised} meal{uncategorised === 1 ? "" : "s"} without a category
                </p>
              ) : null}
            </div>
            {result.categories.length === 0 ? (
              <p className="text-sm text-muted">No categories yet. Add your first one above.</p>
            ) : (
              result.categories.map((category) => {
                const count = mealCounts.get(category.id) ?? 0;
                return (
                  <div key={category.id} className="rounded-brand border border-brand-green/10 bg-brand-white p-5">
                    <p className="mb-3 text-xs font-semibold text-brand-green/60">
                      {count} meal{count === 1 ? "" : "s"}
                      {category.is_active ? "" : " · hidden from website"}
                    </p>
                    <CategoryForm
                      mealCount={count}
                      category={{
                        id: category.id,
                        name: category.name,
                        imageUrl: category.image_url,
                        sortOrder: category.sort_order,
                        isActive: category.is_active,
                      }}
                    />
                  </div>
                );
              })
            )}
          </section>
        </>
      )}
    </div>
  );
}
