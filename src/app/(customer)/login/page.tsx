import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ShieldCheck, Truck, UtensilsCrossed } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { getCurrentUser } from "@/lib/auth";
import { getPublicBusinessProfile } from "@/lib/data/settings";

import { CustomerAuthForm } from "./auth-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in or create an account.",
};

export default async function CustomerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [user, profile] = await Promise.all([getCurrentUser(), getPublicBusinessProfile()]);
  if (user) redirect("/account");
  const params = await searchParams;
  const storeName = profile.settings?.store_name?.trim() || "Eden Bites";

  const trustItems = [
    { icon: UtensilsCrossed, label: "Delicious Meals" },
    { icon: Truck, label: "Fast Delivery" },
    { icon: ShieldCheck, label: "Secure & Reliable" },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-white lg:grid lg:grid-cols-2">
      {/* Desktop photo panel */}
      <aside className="relative hidden overflow-hidden lg:block">
        <Image
          src={profile.content.loginImageUrl}
          alt=""
          fill
          sizes="50vw"
          className="object-cover"
          priority
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-green-ink/90 via-brand-green-ink/30 to-transparent" />
        <div className="absolute left-10 top-10">
          <BrandLogo variant="light" logoUrl={profile.settings?.logo_url} storeName={storeName} imageClassName="h-20" priority />
        </div>
        <div className="absolute inset-x-10 bottom-10 text-white">
          <p className="font-display text-4xl font-extrabold leading-tight">{profile.content.loginTitle}</p>
          <p className="mt-2 max-w-md text-sm text-white/80">{profile.content.loginText}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-brand-lime">
            {trustItems.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5">
                <Icon className="size-4" aria-hidden="true" /> {label}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="relative flex min-h-dvh flex-col overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-green-wash lg:hidden" />

        <header className="relative flex items-center justify-between px-6 pt-6 lg:hidden">
          <BrandLogo logoUrl={profile.settings?.logo_url} storeName={storeName} imageClassName="h-16" priority />
          <div className="relative size-24 overflow-hidden rounded-full shadow-md ring-4 ring-white">
            <Image src={profile.content.loginImageUrl} alt="" fill sizes="6rem" className="object-cover" priority />
          </div>
        </header>

        <div className="relative flex flex-1 flex-col px-6 pb-6 pt-4 lg:justify-center lg:px-12 lg:py-12">
          <div className="mx-auto w-full max-w-md">
            <CustomerAuthForm nextPath={params.next} />
          </div>
        </div>

        <footer className="relative grid grid-cols-3 divide-x divide-gray-300 bg-brand-cream-warm px-6 py-4 text-center text-xs font-semibold text-brand-green lg:hidden">
          {trustItems.map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1 px-1">
              <Icon className="size-4" aria-hidden="true" />
              <span>{label}</span>
            </div>
          ))}
        </footer>
      </div>
    </div>
  );
}
