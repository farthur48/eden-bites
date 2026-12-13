"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export const IN_APP_NAV_KEY = "eden-bites-in-app-nav";

/** Notes when the visitor has moved between pages, so back buttons know history is ours. */
export function NavigationTracker() {
  const pathname = usePathname();
  // Compared by path (not a "first run" flag) so React's dev double-run can't trip it.
  const landing = useRef(pathname);

  useEffect(() => {
    if (pathname === landing.current) return;
    try {
      sessionStorage.setItem(IN_APP_NAV_KEY, "1");
    } catch {}
  }, [pathname]);

  return null;
}
