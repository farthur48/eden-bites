import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import { ChevronRight, Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { Container } from "@/components/layout/container";
import { BackButton } from "@/components/ui/back-button";
import { InstagramLogo, SnapchatLogo, WhatsAppLogo } from "@/components/ui/brand-icons";
import { getPublicBusinessProfile } from "@/lib/data/settings";
import {
  instagramHref,
  mapsHref,
  phoneHref,
  smsHref,
  snapchatHref,
  whatsappChatHref,
} from "@/lib/site-config";
import { getStoreAvailability } from "@/lib/store/availability";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Call, message or find us.",
};

export const dynamic = "force-dynamic";

type Row = {
  label: string;
  value: string;
  href: string;
  icon: LucideIcon | ((props: { className?: string }) => React.ReactNode);
  external?: boolean;
};

export default async function ContactPage() {
  const [{ settings, contact, content }, store] = await Promise.all([
    getPublicBusinessProfile(),
    getStoreAvailability(),
  ]);
  const name = settings?.store_name?.trim() || "Eden Bites";
  const chatNumber = contact.sms ?? contact.phone;
  const whatsapp = whatsappChatHref(chatNumber, `Hi ${name}`);

  // The two main ways to order get big buttons; everything else is listed below.
  const others = ([
    contact.sms ? { label: "Text (SMS)", value: contact.sms, href: smsHref(contact.sms), icon: MessageCircle } : null,
    contact.email ? { label: "Email", value: contact.email, href: `mailto:${contact.email}`, icon: Mail } : null,
    contact.address
      ? { label: "Find us", value: contact.address, href: mapsHref(contact.address), icon: MapPin, external: true }
      : null,
    contact.instagram
      ? { label: "Instagram", value: contact.instagram, href: instagramHref(contact.instagram), icon: InstagramLogo, external: true }
      : null,
    contact.snapchat
      ? { label: "Snapchat", value: contact.snapchat, href: snapchatHref(contact.snapchat), icon: SnapchatLogo, external: true }
      : null,
  ] as Array<Row | null>).filter((row): row is Row => row !== null);

  const hasPrimary = Boolean(contact.phone || whatsapp);

  return (
    <div className="bg-white">
      <section className="bg-brand-green-ink text-white">
        <Container className="pb-16 pt-4 lg:pb-20">
          <BackButton className="bg-white/15 [&>svg]:text-white" />
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">Get in touch</p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight lg:text-5xl">Contact us</h1>
          <p className="mt-3 max-w-md text-base text-white/80">
            Questions about an order, or want to order by phone? We&apos;re happy to help.
          </p>
          <p
            className={cn(
              "mt-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold",
              store.isOpen ? "bg-white/10 text-white" : "bg-amber-100 text-amber-900",
            )}
          >
            <span
              className={cn("size-2 rounded-full", store.isOpen ? "bg-brand-lime" : "bg-amber-600")}
              aria-hidden="true"
            />
            {store.isOpen ? "Open now, taking orders" : store.message || "Orders are paused right now"}
          </p>
        </Container>
      </section>

      <Container className="pb-16">
        <div className="mx-auto max-w-2xl">
          {hasPrimary ? (
            <div className="relative -mt-8 grid grid-cols-2 gap-3">
              {contact.phone ? (
                <a
                  href={phoneHref(contact.phone)}
                  className={cn(
                    "flex flex-col gap-3 rounded-2xl bg-brand-green p-4 text-white shadow-lg transition-colors hover:bg-brand-green-hover",
                    !whatsapp && "col-span-2",
                  )}
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-white/15">
                    <Phone className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-base font-bold">Call us</span>
                    <span className="block truncate text-xs text-white/75">{contact.phone}</span>
                  </span>
                </a>
              ) : null}
              {whatsapp && chatNumber ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    "flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-lg transition-colors hover:border-[#25D366]",
                    !contact.phone && "col-span-2",
                  )}
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#25D366]/10">
                    <WhatsAppLogo className="size-6" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-base font-bold text-gray-900">WhatsApp</span>
                    <span className="block truncate text-xs text-gray-600">{chatNumber}</span>
                  </span>
                </a>
              ) : null}
            </div>
          ) : null}

          {others.length > 0 ? (
            <>
              <h2 className={cn("text-xs font-bold uppercase tracking-[0.2em] text-brand-green", hasPrimary ? "mt-10" : "mt-8")}>
                More ways to reach us
              </h2>
              <ul className="mt-3 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                {others.map((row) => (
                  <li key={row.label}>
                    <a
                      href={row.href}
                      target={row.external ? "_blank" : undefined}
                      rel={row.external ? "noreferrer" : undefined}
                      className="flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-brand-cream-warm"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-cream-warm text-brand-green">
                        <row.icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-gray-900">{row.label}</span>
                        <span className="block truncate text-xs text-gray-600">{row.value}</span>
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-gray-400" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          {!hasPrimary && others.length === 0 ? (
            <p className="mt-8 rounded-2xl bg-brand-cream-warm p-4 text-sm text-gray-700">Contact details are coming soon.</p>
          ) : null}

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-brand-cream-warm p-5">
              <MapPin className="size-5 text-brand-gold-deep" aria-hidden="true" />
              <p className="mt-3 text-sm font-bold text-gray-900">Delivery area</p>
              <p className="mt-1 text-sm text-gray-600">We deliver across {content.deliveryArea}. Pickup is available too.</p>
            </div>
            <div className="rounded-2xl bg-brand-cream-warm p-5">
              <Clock3 className="size-5 text-brand-gold-deep" aria-hidden="true" />
              <p className="mt-3 text-sm font-bold text-gray-900">Ordering</p>
              <p className="mt-1 text-sm text-gray-600">{store.message}</p>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
