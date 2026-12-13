import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

import { CategoryShortcuts } from "@/components/home/category-shortcuts";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { HomeSearchBar } from "@/components/home/home-search-bar";
import { Container } from "@/components/layout/container";
import { MenuExperience } from "@/components/menu/menu-experience";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { OrderAgainButton } from "@/app/(customer)/account/order-again-button";
import { readCustomerProfile } from "@/lib/account/profile";
import { buildReorder } from "@/lib/account/reorder";
import { getCurrentUser } from "@/lib/auth";
import { getMenuCategories } from "@/lib/data/categories";
import { getLastCustomerOrder } from "@/lib/data/customer-orders";
import { formatGhs } from "@/lib/format";
import { getPublicBusinessProfile } from "@/lib/data/settings";
import { getMenuProducts } from "@/lib/menu/catalog";
import { getStoreAvailability } from "@/lib/store/availability";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [menu, store, categories, profile, user] = await Promise.all([
    getMenuProducts(),
    getStoreAvailability(),
    getMenuCategories(),
    getPublicBusinessProfile(),
    getCurrentUser(),
  ]);
  const lastOrder = user ? await getLastCustomerOrder(user.id) : null;
  const firstName = user
    ? (readCustomerProfile(user).fullName || user.email?.split("@")[0] || "").split(/\s+/)[0]
    : "";
  const reorder = lastOrder && store.isOpen ? buildReorder(lastOrder.lines, menu.products) : null;
  const { content } = profile;
  const products = menu.products;
  // Banner meals: those picked in Admin > Website (in that order), otherwise
  // the Specials category, otherwise featured meals. Unavailable ones are skipped.
  const specialsCategoryId = categories.find((c) => c.slug === "specials")?.id ?? null;
  const available = products.filter((p) => p.isAvailable);
  const picked = content.heroProductIds
    .map((id) => available.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const specials = specialsCategoryId ? available.filter((p) => p.categoryId === specialsCategoryId) : [];
  const featured = available.filter((p) => p.isFeatured);
  const heroSlides = (picked.length > 0 ? picked : specials.length > 0 ? specials : featured.length > 0 ? featured : available)
    .slice(0, 6)
    // A banner-only photo from Admin > Website replaces the menu photo here only.
    .map((p) => (content.heroImages[p.id] ? { ...p, imageUrl: content.heroImages[p.id] } : p));
  const popular = (products.filter((p) => p.isFeatured).length >= 4
    ? products.filter((p) => p.isFeatured)
    : products
  ).slice(0, 4);
  const specialsId = categories.find((c) => c.slug === "specials")?.id ?? null;
  const wideProductIds = popular
    .filter((p) => (specialsId ? p.categoryId === specialsId : p.optionGroups.length > 0))
    .map((p) => p.id);

  return (
    <div className="bg-white">
      {/* B. Search Bar */}
      <section className="pt-3 lg:pt-8">
        <Container>
          {user ? (
            <div className="mb-3">
              <p className="text-lg font-extrabold text-gray-900">
                Hi{firstName ? `, ${firstName}` : ""}
              </p>
              {reorder && reorder.items.length > 0 && lastOrder ? (
                <div className="mt-2 flex items-center gap-3 rounded-2xl bg-brand-cream-warm p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-500">Your last order</p>
                    <p className="truncate text-sm font-bold text-gray-900">
                      {lastOrder.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}
                    </p>
                    <p className="text-xs text-gray-600">{formatGhs(lastOrder.totalPesewas)}</p>
                  </div>
                  <OrderAgainButton items={reorder.items} />
                </div>
              ) : (
                <p className="text-sm text-gray-600">What are you craving today?</p>
              )}
            </div>
          ) : null}
          <HomeSearchBar />
        </Container>
      </section>

      {/* C. Hero Section */}
      <section className="pt-4">
        <Container>
          <HeroCarousel
            products={heroSlides}
            mode={content.heroMode}
            title={content.heroTitle}
            subtitle={content.heroSubtitle}
            buttonLabel={content.heroButtonLabel}
          />
          {!store.isOpen ? (
            <p className="mt-3 inline-flex rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
              {store.message || "Orders currently paused"}
            </p>
          ) : null}
        </Container>
      </section>

      {/* D. Food Categories */}
      <section className="pt-5">
        <Container>
          <CategoryShortcuts categories={categories} />
        </Container>
      </section>

      {/* E. Popular Menu */}
      <section className="pt-6">
        <Container>
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-5 w-1 rounded-full bg-brand-lime" aria-hidden="true" />
              <h2 className="text-lg font-bold text-gray-900">Popular Menu</h2>
            </div>
            <Link href="/menu" className="inline-flex items-center gap-0.5 text-sm font-medium text-gray-800">
              See all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {popular.length > 0 ? (
            <MenuExperience
              products={popular}
              store={store}
              showControls={false}
              compactCards
              cardVariant="grid"
              wideProductIds={wideProductIds}
              categoryNames={Object.fromEntries(categories.map((c) => [c.id, c.name]))}
            />
          ) : (
            <EmptyState
              eyebrow="Menu"
              title="Our menu is being prepared"
              description="Fresh meals will appear here soon."
              action={<Link href="/menu" className={buttonStyles()}>Visit the menu</Link>}
            />
          )}
        </Container>
      </section>

      {/* F. Promotional Banner */}
      {content.bannerEnabled ? (
      <section className="pb-10 pt-6 lg:pb-16 lg:pt-8">
        <Container>
          <div className="flex items-center justify-between rounded-2xl border-l-4 border-brand-gold bg-gradient-to-r from-brand-green-hover to-brand-green-soft p-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="relative inline-flex size-10 shrink-0 items-center justify-center text-brand-gold">
                <span className="absolute -top-1 flex gap-0.5" aria-hidden="true">
                  <span className="block h-1.5 w-[2px] -rotate-12 rounded-full bg-brand-gold" />
                  <span className="block h-2 w-[2px] rounded-full bg-brand-gold" />
                  <span className="block h-1.5 w-[2px] rotate-12 rounded-full bg-brand-gold" />
                </span>
                <svg className="mt-1 size-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 14h18" />
                  <path d="M5 14a7 7 0 0 1 14 0" />
                  <path d="M12 5v2" />
                  <path d="M8 19h8" />
                </svg>
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold leading-tight text-white">
                  {content.bannerTitle} <span className="text-brand-gold">{content.bannerHighlight}</span>
                </h2>
                <p className="mt-0.5 text-xs leading-snug text-gray-200">{content.bannerText}</p>
              </div>
            </div>
            <Link
              href="/menu"
              aria-label="See menu"
              className="ml-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gold text-brand-gold-ink transition-colors hover:bg-brand-gold-deep"
            >
              <ChevronRight className="size-5" strokeWidth={2.6} aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </section>
      ) : (
        <div className="pb-10 lg:pb-16" />
      )}
    </div>
  );
}
