"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

function shouldHideFooter(pathname: string) {
  return (
    pathname === "/login" ||
    pathname === "/cart" ||
    pathname === "/checkout" ||
    pathname === "/order-confirmation" ||
    pathname === "/orders" ||
    pathname.startsWith("/order/") ||
    pathname === "/account" ||
    pathname.startsWith("/menu/")
  );
}

export function FooterRouteSwitch({ footer }: { footer: ReactNode }) {
  const pathname = usePathname();

  // App-style pages drop the footer on phones, but desktop always gets it.
  // There, the bottom menu bar stays on screen, so leave room for it. Where the
  // footer shows, the bar slides away over it, so no extra (white) space.
  if (shouldHideFooter(pathname)) {
    return (
      <div className="pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
        <div className="hidden lg:block">{footer}</div>
      </div>
    );
  }
  return footer;
}
