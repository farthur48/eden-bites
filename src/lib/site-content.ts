import { isAllowedImageUrl } from "@/lib/images";
import type { Json } from "@/types/database";

/**
 * Storefront text and images edited from Admin > Website.
 * Stored as one JSON document in store_settings.site_content; any missing or
 * blank field falls back to the default below, so the site never shows gaps.
 */
export type HeroMode = "meals" | "headline";

export type SiteContent = {
  /** "meals": each slide shows that meal's name, price and link; "headline": the fixed text below. */
  heroMode: HeroMode;
  /** Meals shown in the homepage banner, in order. Empty = the Specials category. */
  heroProductIds: string[];
  /** Banner-only photos per meal id; meals without one use their menu photo. */
  heroImages: Record<string, string>;
  heroTitle: string;
  heroSubtitle: string;
  heroButtonLabel: string;
  deliveryArea: string;
  bannerEnabled: boolean;
  bannerTitle: string;
  bannerHighlight: string;
  bannerText: string;
  aboutText: string;
  servicePoints: string[];
  footerTagline: string;
  loginImageUrl: string;
  loginTitle: string;
  loginText: string;
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroMode: "meals",
  heroProductIds: [],
  heroImages: {},
  heroTitle: "Good Food,\nGood Mood",
  heroSubtitle: "Delicious meals, freshly prepared for you.",
  heroButtonLabel: "Order Now",
  deliveryArea: "Kumasi",
  bannerEnabled: true,
  bannerTitle: "Cravings?",
  bannerHighlight: "We've Got You!",
  bannerText: "Enjoy great meals with fast delivery.",
  aboutText:
    "{name} serves freshly made Ghanaian meals for delivery and pickup. Good food, prepared with care, for everyday moments worth enjoying.",
  servicePoints: [
    "Delivery across our service areas",
    "Pickup available at your convenience",
    "Pay on delivery or pickup",
  ],
  footerTagline: "Freshly made, made with care.",
  loginImageUrl: "/menu/banku-tilapia.jpg",
  loginTitle: "Life in every bite.",
  loginText: "Freshly made Ghanaian meals, delivered hot or ready for pickup.",
};

export const SITE_CONTENT_LIMITS = {
  heroSlides: 6,
  heroTitle: 80,
  heroSubtitle: 160,
  heroButtonLabel: 30,
  deliveryArea: 40,
  bannerTitle: 40,
  bannerHighlight: 40,
  bannerText: 120,
  aboutText: 400,
  servicePoint: 80,
  servicePoints: 6,
  footerTagline: 80,
  loginTitle: 60,
  loginText: 160,
} as const;

export function parseSiteContent(raw: Json | null | undefined): SiteContent {
  const value =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, Json | undefined>)
      : {};
  const text = (key: keyof SiteContent) => {
    const v = value[key];
    return typeof v === "string" && v.trim() ? v.trim() : (DEFAULT_SITE_CONTENT[key] as string);
  };
  const points = Array.isArray(value.servicePoints)
    ? value.servicePoints.filter((p): p is string => typeof p === "string" && p.trim() !== "").map((p) => p.trim())
    : [];
  const loginImage = text("loginImageUrl");

  const heroIds = Array.isArray(value.heroProductIds)
    ? value.heroProductIds.filter((id): id is string => typeof id === "string" && id.length <= 80)
    : [];

  const heroImages: Record<string, string> = {};
  if (value.heroImages && typeof value.heroImages === "object" && !Array.isArray(value.heroImages)) {
    for (const [id, url] of Object.entries(value.heroImages)) {
      if (id.length <= 80 && typeof url === "string" && isAllowedImageUrl(url)) heroImages[id] = url;
    }
  }

  return {
    heroMode: value.heroMode === "headline" ? "headline" : "meals",
    heroImages,
    heroProductIds: [...new Set(heroIds)].slice(0, SITE_CONTENT_LIMITS.heroSlides),
    heroTitle: text("heroTitle"),
    heroSubtitle: text("heroSubtitle"),
    heroButtonLabel: text("heroButtonLabel"),
    deliveryArea: text("deliveryArea"),
    bannerEnabled: typeof value.bannerEnabled === "boolean" ? value.bannerEnabled : DEFAULT_SITE_CONTENT.bannerEnabled,
    bannerTitle: text("bannerTitle"),
    bannerHighlight: text("bannerHighlight"),
    bannerText: text("bannerText"),
    aboutText: text("aboutText"),
    servicePoints: points.length > 0 ? points : DEFAULT_SITE_CONTENT.servicePoints,
    footerTagline: text("footerTagline"),
    loginImageUrl: isAllowedImageUrl(loginImage) ? loginImage : DEFAULT_SITE_CONTENT.loginImageUrl,
    loginTitle: text("loginTitle"),
    loginText: text("loginText"),
  };
}

/** Replaces the {name} placeholder with the business name. */
export function withBusinessName(text: string, name: string): string {
  return text.replaceAll("{name}", name);
}
