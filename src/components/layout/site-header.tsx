import Link from "next/link";
import { MapPin, Settings } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { CartLink } from "@/components/cart/cart-link";
import { Container } from "@/components/layout/container";
import { HideOnAccount, ShowOnAccount } from "@/components/layout/account-route-visibility";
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
          <div
            className="inline-flex max-w-[10rem] items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1"
            aria-label={`Delivering in ${location} only`}
            title={`Delivering in ${location} only`}
          >
            <MapPin className="size-4 shrink-0 text-black" aria-hidden="true" />
            <span className="truncate text-sm font-medium text-gray-900">{location}</span>
          </div>
        </HideOnCart>

        <div className="hidden flex-1 justify-center lg:flex">
          <SiteNav />
        </div>

        <div className="flex items-center justify-end gap-1">
          <HideOnAccount>
            <CartLink />
          </HideOnAccount>
          <ShowOnAccount>
            <button
              type="button"
              aria-label="Settings"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-800 shadow-sm"
            >
              <Settings className="size-5" aria-hidden="true" />
            </button>
          </ShowOnAccount>
          <Link href="/menu" className={buttonStyles({ variant: "accent", size: "md", className: "hidden lg:inline-flex" })}>
            Order Now
          </Link>
        </div>
      </Container>
    </header>
  );
}
