import Link from "next/link";

import { BrandLogo } from "@/components/brand/brand-logo";
import { CartLink } from "@/components/cart/cart-link";
import { Container } from "@/components/layout/container";
import { DeliveryPill } from "@/components/layout/delivery-pill";
import { HideOnCart } from "@/components/layout/hide-on-cart";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteNav } from "@/components/layout/site-nav";
import { buttonStyles } from "@/components/ui/button";
import { getPublicBusinessProfile } from "@/lib/data/settings";

export async function SiteHeader() {
  const profile = await getPublicBusinessProfile();
  const location = profile.content.deliveryArea;
  const storeName = profile.settings?.store_name?.trim() || "Eden Bites";

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/98 backdrop-blur supports-[backdrop-filter]:bg-white/95">
      <Container className="flex h-14 items-center justify-between gap-2 lg:h-20">
        <div className="flex min-w-0 items-center gap-2 lg:hidden">
          <MobileNav />
          <BrandLogo href="/" logoUrl={profile.settings?.logo_url} storeName={storeName} imageClassName="h-12" priority />
        </div>

        <div className="hidden min-w-0 items-center gap-4 lg:flex">
          <BrandLogo href="/" logoUrl={profile.settings?.logo_url} storeName={storeName} imageClassName="h-[4.5rem]" priority />
        </div>

        <HideOnCart className="flex flex-1 justify-center px-1 lg:hidden">
          <DeliveryPill area={location} />
        </HideOnCart>

        <div className="hidden flex-1 justify-center lg:flex">
          <SiteNav />
        </div>

        <div className="flex items-center justify-end gap-1">
          <CartLink />
          <Link href="/menu" className={buttonStyles({ variant: "accent", size: "md", className: "hidden lg:inline-flex" })}>
            Order Now
          </Link>
        </div>
      </Container>
    </header>
  );
}
