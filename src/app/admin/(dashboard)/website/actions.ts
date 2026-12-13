"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import { uploadMenuImage } from "@/lib/data/menu-admin";
import { hasPublicEnv } from "@/lib/env";
import { isAllowedImageUrl } from "@/lib/images";
import { SITE_CONTENT_LIMITS as L, type SiteContent } from "@/lib/site-content";
import { createClient } from "@/lib/supabase/server";

export type WebsiteFormState =
  | { status: "idle" }
  | { status: "error"; message: string };

export async function saveWebsiteContentAction(
  _previous: WebsiteFormState,
  formData: FormData,
): Promise<WebsiteFormState> {
  await requireAdmin();
  if (!hasPublicEnv()) return { status: "error", message: "Supabase is not configured." };

  let loginImageUrl = readText(formData.get("loginImageUrl"), 1000);
  if (loginImageUrl && !isAllowedImageUrl(loginImageUrl)) loginImageUrl = "";
  const loginImage = formData.get("loginImage");
  if (loginImage instanceof File && loginImage.size > 0) {
    const upload = await uploadMenuImage(loginImage, "site");
    if (!upload.ok) return { status: "error", message: upload.message };
    loginImageUrl = upload.url;
  }

  // Banner-only photos: one optional upload (or kept URL) per banner meal.
  const heroImages: Record<string, string> = {};
  for (const id of formData.getAll("heroImageIds")) {
    if (typeof id !== "string" || !id || id.length > 80) continue;
    if (formData.get(`heroImageRemove:${id}`) === "on") continue;
    const file = formData.get(`heroImage:${id}`);
    if (file instanceof File && file.size > 0) {
      const upload = await uploadMenuImage(file, "site");
      if (!upload.ok) return { status: "error", message: upload.message };
      heroImages[id] = upload.url;
      continue;
    }
    const kept = readText(formData.get(`heroImageUrl:${id}`), 1000);
    if (kept && isAllowedImageUrl(kept)) heroImages[id] = kept;
  }

  // Blank fields are saved blank and fall back to the defaults when shown.
  const content: SiteContent = {
    heroImages,
    heroMode: formData.get("heroMode") === "headline" ? "headline" : "meals",
    heroProductIds: [
      ...new Set(
        formData
          .getAll("heroProductIds")
          .filter((id): id is string => typeof id === "string" && id.length > 0 && id.length <= 80),
      ),
    ].slice(0, L.heroSlides),
    heroTitle: readMultiline(formData.get("heroTitle"), L.heroTitle, 3),
    heroSubtitle: readText(formData.get("heroSubtitle"), L.heroSubtitle),
    heroButtonLabel: readText(formData.get("heroButtonLabel"), L.heroButtonLabel),
    deliveryArea: readText(formData.get("deliveryArea"), L.deliveryArea),
    bannerEnabled: formData.get("bannerEnabled") === "on",
    bannerTitle: readText(formData.get("bannerTitle"), L.bannerTitle),
    bannerHighlight: readText(formData.get("bannerHighlight"), L.bannerHighlight),
    bannerText: readText(formData.get("bannerText"), L.bannerText),
    aboutText: readText(formData.get("aboutText"), L.aboutText),
    servicePoints: readText(formData.get("servicePoints"), 1000)
      .split(/\r?\n/)
      .map((line) => line.trim().slice(0, L.servicePoint))
      .filter(Boolean)
      .slice(0, L.servicePoints),
    footerTagline: readText(formData.get("footerTagline"), L.footerTagline),
    loginImageUrl,
    loginTitle: readText(formData.get("loginTitle"), L.loginTitle),
    loginText: readText(formData.get("loginText"), L.loginText),
  };

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("store_settings")
      .upsert({ id: "main", site_content: content });
    if (error) {
      // 42703 = undefined column, PGRST204 = column not in schema cache
      if (error.code === "42703" || error.code === "PGRST204") {
        return { status: "error", message: "Run migration 0009 in Supabase first, then save again." };
      }
      return { status: "error", message: "Could not save the website content." };
    }
  } catch {
    return { status: "error", message: "Could not save the website content." };
  }

  revalidatePath("/", "layout");
  redirect("/admin/website?saved=1");
}

function readText(value: FormDataEntryValue | null, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function readMultiline(value: FormDataEntryValue | null, maxLength: number, maxLines: number): string {
  return readText(value, maxLength)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, maxLines)
    .join("\n");
}
