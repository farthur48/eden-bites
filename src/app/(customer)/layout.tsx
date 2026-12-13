import type { ReactNode } from "react";

import { FooterRouteSwitch } from "@/components/layout/footer-route-switch";
import { HideOnLogin } from "@/components/layout/hide-on-login";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { NavigationTracker } from "@/components/layout/navigation-tracker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-green focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-brand-white"
      >
        Skip to content
      </a>
      <HideOnLogin>
        <SiteHeader />
      </HideOnLogin>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <HideOnLogin>
        <FooterRouteSwitch footer={<SiteFooter />} />
        <MobileBottomNav />
        <NavigationTracker />
      </HideOnLogin>
    </div>
  );
}
