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

  return (
    <div className="pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      {shouldHideFooter(pathname) ? null : footer}
    </div>
  );
}
