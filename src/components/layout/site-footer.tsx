import Link from "next/link";
import { ArrowRight, Camera, Ghost, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { Container } from "@/components/layout/container";
import { buttonStyles } from "@/components/ui/button";
import { getPublicBusinessProfile } from "@/lib/data/settings";
import {
  instagramHref,
  mapsHref,
  phoneHref,
  smsHref,
  snapchatHref,
} from "@/lib/site-config";
import { withBusinessName } from "@/lib/site-content";

const year = new Date().getFullYear();

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/#story", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export async function SiteFooter() {
  const profile = await getPublicBusinessProfile();
  const businessName = profile.settings?.store_name?.trim() || "Eden Bites";
  const { contact, content } = profile;

  const socials = [
    contact.instagram
      ? { label: "Instagram", href: instagramHref(contact.instagram), icon: Camera }
      : null,
    contact.snapchat
      ? { label: "Snapchat", href: snapchatHref(contact.snapchat), icon: Ghost }
      : null,
    contact.email
      ? { label: "Email", href: `mailto:${contact.email}`, icon: Mail }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <footer data-site-footer className="mt-auto bg-[#0b2711] text-brand-cream">
      <Container className="py-12 sm:py-14 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.75fr_0.75fr_1.15fr] lg:gap-12">
          <div id="story" className="max-w-sm scroll-mt-28">
            <BrandLogo variant="light" logoUrl={profile.settings?.logo_url} storeName={businessName} />
            <p className="mt-5 text-sm leading-7 text-brand-cream/72">
              {withBusinessName(content.aboutText, businessName)}
            </p>
            <Link
              href="/menu"
              className={buttonStyles({
                variant: "accent",
                size: "sm",
                className: "mt-6 w-fit",
              })}
            >
              Browse menu
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            {socials.length > 0 ? (
            <div className="mt-6 flex flex-wrap gap-2.5">
              {socials.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target={social.href.startsWith("http") ? "_blank" : undefined}
                      rel={social.href.startsWith("http") ? "noreferrer" : undefined}
                      aria-label={social.label}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 text-brand-cream/80 transition-colors hover:border-brand-lime/50 hover:text-brand-lime"
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </a>
                  );
                })}
            </div>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:col-span-2 lg:col-span-2 lg:grid-cols-2 lg:gap-12">
            <div>
              <h2 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-brand-lime">
                Navigation
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-brand-cream/72">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/cart" className="transition-colors hover:text-white">
                    Cart
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-brand-lime">
                Service
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-brand-cream/72">
                {content.servicePoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-lime/70" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div id="contact" className="scroll-mt-28 sm:col-span-2 lg:col-span-1">
            <h2 className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-brand-lime">
              Contact
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-brand-cream/72">
              {contact.email ? (
                <li>
                  <a href={`mailto:${contact.email}`} className="group flex items-start gap-2.5 break-all transition-colors hover:text-white">
                    <Mail className="mt-0.5 size-4 shrink-0 text-brand-lime/70 transition-colors group-hover:text-brand-lime" />
                    <span>{contact.email}</span>
                  </a>
                </li>
              ) : null}
              {contact.address ? (
                <li>
                  <a href={mapsHref(contact.address)} target="_blank" rel="noreferrer" className="group flex items-start gap-2.5 transition-colors hover:text-white">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-brand-lime/70 transition-colors group-hover:text-brand-lime" />
                    <span>{contact.address}</span>
                  </a>
                </li>
              ) : null}
              {!contact.email && !contact.address && !contact.phone && !contact.sms ? (
                <li className="text-xs text-brand-cream/75">
                  Contact details will appear here once configured.
                </li>
              ) : null}
            </ul>
            {(contact.sms || contact.phone) ? (
              <div className="mt-5 flex flex-wrap gap-2.5">
                {contact.sms ? (
                  <a
                    href={smsHref(contact.sms)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-brand-cream/85 transition-colors hover:border-brand-lime/50 hover:text-brand-lime"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Message
                  </a>
                ) : null}
                {contact.phone ? (
                  <a
                    href={phoneHref(contact.phone)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-brand-cream/85 transition-colors hover:border-brand-lime/50 hover:text-brand-lime"
                  >
                    <Phone className="size-4" aria-hidden="true" />
                    Call
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-brand-cream/75 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} {businessName}. All rights reserved.</p>
          <p>{content.footerTagline}</p>
        </Container>
      </div>
    </footer>
  );
}
