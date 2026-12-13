import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bike, ShoppingBag, Wallet } from "lucide-react";

import { Container } from "@/components/layout/container";
import { BackButton } from "@/components/ui/back-button";
import { getMenuCategories } from "@/lib/data/categories";
import { getPublicBusinessProfile } from "@/lib/data/settings";
import { formatGhsCompact } from "@/lib/format";
import { getMenuProducts } from "@/lib/menu/catalog";
import { withBusinessName } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "About us",
  description: "Who we are and how ordering works.",
};

export const dynamic = "force-dynamic";

const POINT_ICONS = [Bike, ShoppingBag, Wallet];

export default async function AboutPage() {
  const [{ settings, content }, menu, categories] = await Promise.all([
    getPublicBusinessProfile(),
    getMenuProducts(),
    getMenuCategories(),
  ]);
  const name = settings?.store_name?.trim() || "Eden Bites";
  const specialsId = categories.find((c) => c.slug === "specials")?.id ?? null;
  const available = menu.products.filter((p) => p.isAvailable);
  const signature = (specialsId ? available.filter((p) => p.categoryId === specialsId) : available).slice(0, 4);
  const lead = signature[0];
  const heroImage = (lead && content.heroImages[lead.id]) || lead?.imageUrl || content.loginImageUrl;

  return (
    <div className="bg-white">
      {/* Header: photo with the page title on a green wash */}
      <section className="relative isolate overflow-hidden bg-brand-green-ink text-white">
        <div className="absolute inset-y-0 right-0 -z-10 w-full md:w-[60%]">
          <Image src={heroImage} alt="" fill priority sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-green-ink via-brand-green-ink/80 to-brand-green-ink/30 md:via-brand-green-ink/50 md:to-transparent" />
        </div>
        <Container className="pb-12 pt-4 lg:pb-20">
          <BackButton className="bg-white/15 backdrop-blur [&>svg]:text-white" />
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">Our story</p>
          <h1 className="mt-2 max-w-md text-4xl font-extrabold leading-tight lg:text-5xl">About {name}</h1>
          <p className="mt-3 max-w-sm text-base text-white/85">{content.footerTagline}</p>
        </Container>
      </section>

      {/* Story */}
      <Container className="py-10 lg:py-14">
        <div className="max-w-2xl">
          <span className="block h-1 w-10 rounded-full bg-brand-gold" aria-hidden="true" />
          <p className="mt-5 text-lg leading-8 text-gray-800 lg:text-xl lg:leading-9">
            {withBusinessName(content.aboutText, name)}
          </p>
        </div>

        {/* How it works */}
        <h2 className="mt-12 text-xs font-bold uppercase tracking-[0.2em] text-brand-green">How it works</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {content.servicePoints.map((point, index) => {
            const Icon = POINT_ICONS[index % POINT_ICONS.length];
            return (
              <li
                key={point}
                className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-brand-cream-warm p-4 sm:block sm:p-5"
              >
                <div className="flex shrink-0 items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-full bg-white text-brand-green shadow-sm">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="hidden text-2xl font-extrabold text-brand-gold/70 sm:inline">0{index + 1}</span>
                </div>
                <p className="min-w-0 flex-1 text-sm font-semibold leading-6 text-gray-900 sm:mt-4">{point}</p>
                <span className="text-lg font-extrabold text-brand-gold/70 sm:hidden">0{index + 1}</span>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-sm text-gray-600">
          We deliver in <span className="font-semibold text-gray-900">{content.deliveryArea}</span>.
        </p>

        {/* Signature plates */}
        {signature.length > 0 ? (
          <>
            <div className="mt-12 flex items-end justify-between gap-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-green">Signature plates</h2>
              <Link href="/menu" className="text-sm font-semibold text-brand-green hover:underline">
                Full menu
              </Link>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {signature.map((product) => (
                <li key={product.id}>
                  <Link href={`/menu/${product.slug}`} className="group block">
                    <span className="relative block aspect-square overflow-hidden rounded-2xl bg-brand-cream-warm">
                      <Image
                        src={product.imageUrl}
                        alt={product.imageAlt || product.name}
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </span>
                    <span className="mt-2 block text-sm font-bold text-gray-900">{product.name}</span>
                    <span className="block text-sm text-gray-600">{formatGhsCompact(product.pricePesewas)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {/* Call to action */}
        <div className="mt-12 rounded-3xl bg-brand-green p-6 text-white sm:flex sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-2xl font-extrabold">Hungry yet?</h2>
            <p className="mt-1 text-sm text-white/80">Order in a few taps and pay when your food arrives.</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 sm:mt-0">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-full bg-brand-lime px-5 py-3 text-sm font-bold text-gray-900 hover:bg-brand-lime-deep"
            >
              Browse menu <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center rounded-full border border-white/40 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Contact us
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
