import type { Metadata } from "next";

import { WebsiteForm } from "@/components/admin/website-form";
import { EmptyState } from "@/components/ui/empty-state";
import { getMenuCategories } from "@/lib/data/categories";
import { getBusinessSettings } from "@/lib/data/settings";
import { getMenuProducts } from "@/lib/menu/catalog";
import { hasPublicEnv } from "@/lib/env";
import { parseSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Website content",
  robots: { index: false, follow: false },
};

export default async function AdminWebsitePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ saved }, settings, menu, categories] = await Promise.all([
    searchParams,
    getBusinessSettings(),
    getMenuProducts(),
    getMenuCategories(),
  ]);
  const specialsId = categories.find((c) => c.slug === "specials")?.id ?? null;
  const specialIds = specialsId ? menu.products.filter((p) => p.categoryId === specialsId).map((p) => p.id) : [];

  if (!hasPublicEnv()) {
    return (
      <EmptyState
        eyebrow="Database"
        title="Connect Supabase to edit the website"
        description="Add Supabase credentials and apply migrations first."
      />
    );
  }

  // The column only exists once migration 0009 has been run.
  const migrationMissing = settings !== null && !("site_content" in settings);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-brand-green-deep">
          Website
        </h1>
        <p className="mt-1 text-sm text-muted">
          Change the words and pictures customers see. Meals, prices and photos are under Menu; category pictures are under
          Categories; the logo and contact details are under Settings.
        </p>
      </div>

      {saved === "1" ? (
        <p className="rounded-xl border border-brand-green/20 bg-brand-green-wash px-4 py-3 text-sm font-medium text-brand-green">
          Website updated. Changes are live now.
        </p>
      ) : null}

      {migrationMissing ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p className="font-semibold">One-time setup needed</p>
          <p className="mt-1">
            Run <code className="rounded bg-white/70 px-1">supabase/migrations/0009_categories_and_site_content.sql</code> in
            the Supabase SQL editor before saving. The site is showing the default text below until then.
          </p>
        </div>
      ) : null}

      <WebsiteForm
        content={parseSiteContent(settings?.site_content)}
        defaultHeroIds={specialIds}
        meals={menu.products.map((p) => ({ id: p.id, name: p.name, imageUrl: p.imageUrl, pricePesewas: p.pricePesewas, isAvailable: p.isAvailable }))}
      />
    </div>
  );
}
