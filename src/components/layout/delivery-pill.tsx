"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

function savedAddress(meta: Record<string, unknown> | undefined) {
  const address = typeof meta?.delivery_address === "string" ? meta.delivery_address.trim() : "";
  const area = typeof meta?.delivery_area === "string" ? meta.delivery_area.trim() : "";
  return address || area;
}

/**
 * Shows "Deliver to <saved address>" for signed-in customers with a saved
 * address, otherwise the delivery area. Read in the browser so pages stay fast.
 */
export function DeliveryPill({ area }: { area: string }) {
  const pathname = usePathname();
  const [address, setAddress] = useState("");

  useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return; // Supabase not configured
    }
    let active = true;
    // Display only, so the locally stored session is enough (no network call).
    supabase.auth.getSession().then(({ data }) => {
      if (active) setAddress(savedAddress(data.session?.user.user_metadata));
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setAddress(savedAddress(session?.user.user_metadata));
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [pathname]);

  if (address) {
    return (
      <Link
        href="/account/edit"
        aria-label={`Delivering to ${address}. Change address`}
        className="inline-flex min-w-0 max-w-[11rem] items-center gap-1.5 rounded-full bg-gray-100 py-1 pl-2.5 pr-3"
      >
        <MapPin className="size-4 shrink-0 text-brand-green" aria-hidden="true" />
        <span className="min-w-0 leading-tight">
          <span className="block text-[10px] font-semibold text-gray-500">Deliver to</span>
          <span className="block truncate text-xs font-bold text-gray-900">{address}</span>
        </span>
      </Link>
    );
  }

  return (
    <div
      className="inline-flex max-w-[10rem] items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1"
      aria-label={`Delivering in ${area} only`}
      title={`Delivering in ${area} only`}
    >
      <MapPin className="size-4 shrink-0 text-black" aria-hidden="true" />
      <span className="truncate text-sm font-medium text-gray-900">{area}</span>
    </div>
  );
}
