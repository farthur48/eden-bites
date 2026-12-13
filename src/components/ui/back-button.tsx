"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { IN_APP_NAV_KEY } from "@/components/layout/navigation-tracker";
import { cn } from "@/lib/utils";

/**
 * The round back button used at the top of inner pages. Goes back in history
 * when there is somewhere to go back to; otherwise (a shared link opened in a
 * new tab) it goes to `fallbackHref`.
 */
export function BackButton({ fallbackHref = "/", className }: { fallbackHref?: string; className?: string }) {
  const router = useRouter();

  function handleClick() {
    let movedWithinSite = document.referrer.startsWith(window.location.origin);
    try {
      movedWithinSite ||= sessionStorage.getItem(IN_APP_NAV_KEY) === "1";
    } catch {}
    if (movedWithinSite && window.history.length > 1) router.back();
    else router.push(fallbackHref);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Back"
      className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-cream-warm", className)}
    >
      <ChevronLeft className="size-5 text-gray-900" aria-hidden="true" />
    </button>
  );
}
