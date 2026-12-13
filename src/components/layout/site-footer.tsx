import Link from "next/link";
import { Mail, Phone } from "lucide-react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { Container } from "@/components/layout/container";
import { InstagramLogo, SnapchatLogo, WhatsAppLogo } from "@/components/ui/brand-icons";
import { getPublicBusinessProfile } from "@/lib/data/settings";
import { instagramHref, phoneHref, snapchatHref, whatsappChatHref } from "@/lib/site-config";
import { withBusinessName } from "@/lib/site-content";

const year = new Date().getFullYear();

const navLinks = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact" },
  { href: "/orders", label: "My orders" },
];

const HEADING =
  "text-[0.68rem] font-bold uppercase tracking-[0.22em] text-brand-green after:mt-2 after:block after:h-0.5 after:w-6 after:rounded-full after:bg-brand-gold";

export async function SiteFooter() {
  const profile = await getPublicBusinessProfile();
  const businessName = profile.settings?.store_name?.trim() || "Eden Bites";
  const { contact, content } = profile;
  const chatNumber = contact.sms ?? contact.phone;
  const whatsapp = whatsappChatHref(chatNumber, `Hi ${businessName}`);

  // Quick ways to reach the business; full details live on /contact.
  const actions = [
    contact.phone ? { label: "Call", href: phoneHref(contact.phone), icon: Phone, external: false } : null,
    whatsapp ? { label: "WhatsApp", href: whatsapp, icon: WhatsAppLogo, external: true } : null,
    contact.instagram
      ? { label: "Instagram", href: instagramHref(contact.instagram), icon: InstagramLogo, external: true }
      : null,
    contact.snapchat ? { label: "Snapchat", href: snapchatHref(contact.snapchat), icon: SnapchatLogo, external: true } : null,
    contact.email ? { label: "Email", href: `mailto:${contact.email}`, icon: Mail, external: false } : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <footer data-site-footer className="mt-auto border-t-4 border-brand-gold bg-brand-cream-warm text-gray-700">
      <Container className="py-10 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr_1.2fr] lg:gap-12">
          <div className="max-w-sm">
            {/* The logo sits on the gold top line: the line crosses it about a third of
                the way down and runs behind it. */}
            <BrandLogo
              variant="light"
              logoUrl={profile.settings?.logo_url}
              storeName={businessName}
              className="relative z-10 -mt-[4.1rem] flex w-fit lg:-mt-[4.6rem]"
            />
            <p className="mt-4 line-clamp-3 text-sm leading-6 text-gray-700">
              {withBusinessName(content.aboutText, businessName)}
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className={HEADING}>Explore</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-700 transition-colors hover:text-brand-green">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {actions.length > 0 ? (
            <div className="min-w-0">
              <h2 className={HEADING}>Get in touch</h2>
              <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
                {actions.map((action) => (
                  <a
                    key={action.label}
                    href={action.href}
                    target={action.external ? "_blank" : undefined}
                    rel={action.external ? "noreferrer" : undefined}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-green/15 bg-white px-3 py-1.5 text-xs font-semibold text-brand-green transition-colors hover:border-brand-gold hover:bg-brand-gold-soft sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    <action.icon className="size-3.5 sm:size-4" />
                    {action.label}
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </Container>
      <div className="border-t border-brand-green/10">
        <Container className="flex flex-col gap-1.5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {businessName} · {content.footerTagline}
          </p>
          <Link href="/credits" className="w-fit hover:text-brand-green">
            Photo credits
          </Link>
        </Container>
      </div>
    </footer>
  );
}
