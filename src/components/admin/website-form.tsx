"use client";

import { useActionState, useState, type ReactNode } from "react";
import Image from "next/image";

import {
  saveWebsiteContentAction,
  type WebsiteFormState,
} from "@/app/admin/(dashboard)/website/actions";
import { buttonStyles } from "@/components/ui/button";
import { SITE_CONTENT_LIMITS as L, type SiteContent } from "@/lib/site-content";
import { MAX_IMAGE_BYTES, MAX_IMAGE_LABEL, takeImageFile } from "@/lib/upload-limits";

const initialState: WebsiteFormState = { status: "idle" };

export type HeroMealOption = { id: string; name: string; imageUrl: string; pricePesewas: number; isAvailable: boolean };

export function WebsiteForm({
  content,
  meals,
  defaultHeroIds = [],
}: {
  content: SiteContent;
  meals: HeroMealOption[];
  /** Meals the banner shows when none are ticked (the Specials). */
  defaultHeroIds?: string[];
}) {
  const [state, formAction, isPending] = useActionState(saveWebsiteContentAction, initialState);
  const [heroMode, setHeroMode] = useState(content.heroMode);
  const [heroIds, setHeroIds] = useState<string[]>(content.heroProductIds);
  const [bannerPreviews, setBannerPreviews] = useState<Record<string, string>>({});
  const [bannerRemoved, setBannerRemoved] = useState<Record<string, boolean>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);
  const bannerMeals = (heroIds.length > 0 ? heroIds : defaultHeroIds)
    .map((id) => meals.find((meal) => meal.id === id))
    .filter((meal): meal is HeroMealOption => Boolean(meal));
  const [loginPreview, setLoginPreview] = useState(content.loginImageUrl);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        // Everything is sent in one request, which Netlify caps; keep it safe.
        const total = [...event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="file"]')].reduce(
          (sum, input) => sum + (input.files?.[0]?.size ?? 0),
          0,
        );
        if (total > MAX_IMAGE_BYTES) {
          event.preventDefault();
          setUploadError(`These photos add up to ${(total / (1024 * 1024)).toFixed(1)} MB. Save up to ${MAX_IMAGE_LABEL} at a time: upload one or two, save, then do the rest.`);
        } else {
          setUploadError(null);
        }
      }}
      className="space-y-5"
    >
      {uploadError ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
          {uploadError}
        </p>
      ) : null}
      {state.status === "error" ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          <Section title="Homepage banner" hint="The big slide at the top of the homepage. Pick the meals it rotates through and how each slide reads.">
            <fieldset>
              <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-green/60">Each slide shows</legend>
              <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                {([
                  ["meals", "The meal's name & price", "Button opens that meal."],
                  ["headline", "Your headline below", "Photos rotate; button opens the menu."],
                ] as const).map(([value, title, note]) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer gap-2.5 rounded-xl border p-3 ${heroMode === value ? "border-brand-green bg-brand-green-wash" : "border-brand-green/15"}`}
                  >
                    <input
                      type="radio"
                      name="heroMode"
                      value={value}
                      checked={heroMode === value}
                      onChange={() => setHeroMode(value)}
                      className="mt-0.5 size-4 accent-brand-green"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-brand-green">{title}</span>
                      <span className="block text-xs text-muted">{note}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-green/60">
                Meals in the banner ({heroIds.length}/{L.heroSlides})
              </p>
              <p className="mt-0.5 text-[0.65rem] text-muted">
                Tick up to {L.heroSlides}; they show in the order you tick them. None ticked = all meals in Specials.
              </p>
              {heroIds.map((id) => (
                <input key={id} type="hidden" name="heroProductIds" value={id} />
              ))}
              <ul className="mt-2 max-h-72 divide-y divide-brand-green/10 overflow-y-auto rounded-xl border border-brand-green/15">
                {meals.map((meal) => {
                  const position = heroIds.indexOf(meal.id);
                  const checked = position !== -1;
                  const full = !checked && heroIds.length >= L.heroSlides;
                  return (
                    <li key={meal.id}>
                      <label className={`flex items-center gap-3 px-3 py-2 ${full ? "opacity-50" : "cursor-pointer"}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={full}
                          onChange={() =>
                            setHeroIds((ids) => (checked ? ids.filter((id) => id !== meal.id) : [...ids, meal.id]))
                          }
                          className="size-4 accent-brand-green"
                        />
                        <span className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-brand-cream">
                          <Image src={meal.imageUrl} alt="" fill sizes="36px" className="object-cover" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-brand-green">
                          {meal.name}
                          {!meal.isAvailable ? <span className="ml-1 text-xs text-muted">(unavailable, hidden)</span> : null}
                        </span>
                        {checked ? (
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-green text-xs font-bold text-white">
                            {position + 1}
                          </span>
                        ) : null}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-green/60">Banner photos</p>
              <p className="mt-0.5 text-[0.65rem] text-muted">
                Optional, banner only. Your menu photos are not changed. Best: a wide (landscape) close-up, at least 1600
                pixels wide, food in the centre or right. Meals without one use their menu photo.
              </p>
              <ul className="mt-2 space-y-2">
                {bannerMeals.map((meal) => {
                  const saved = content.heroImages[meal.id] ?? "";
                  const removed = bannerRemoved[meal.id] ?? false;
                  const preview = bannerPreviews[meal.id] ?? (saved && !removed ? saved : "");
                  return (
                    <li key={meal.id} className="flex items-center gap-3 rounded-xl border border-brand-green/15 p-2.5">
                      <input type="hidden" name="heroImageIds" value={meal.id} />
                      <input type="hidden" name={`heroImageUrl:${meal.id}`} value={saved} />
                      <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-brand-cream">
                        {preview.startsWith("blob:") ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={preview} alt="" className="size-full object-cover" />
                        ) : (
                          <Image src={preview || meal.imageUrl} alt="" fill sizes="96px" className={`object-cover ${preview ? "" : "opacity-50"}`} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-brand-green">{meal.name}</span>
                        <span className="block text-[0.65rem] text-muted">{preview ? "Banner photo set" : "Using menu photo"}</span>
                        <input
                          type="file"
                          name={`heroImage:${meal.id}`}
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          aria-label={`Banner photo for ${meal.name}`}
                          onChange={(event) => {
                            const file = takeImageFile(event.target);
                            setBannerPreviews((p) => {
                              const next = { ...p };
                              if (file) next[meal.id] = URL.createObjectURL(file);
                              else delete next[meal.id];
                              return next;
                            });
                            if (file) setBannerRemoved((r) => ({ ...r, [meal.id]: false }));
                          }}
                          className="mt-1 block w-full text-xs text-muted file:mr-2 file:rounded-full file:border-0 file:bg-brand-green file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-white"
                        />
                      </span>
                      {saved && !bannerPreviews[meal.id] ? (
                        <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-muted">
                          <input
                            type="checkbox"
                            name={`heroImageRemove:${meal.id}`}
                            checked={removed}
                            onChange={(event) => setBannerRemoved((r) => ({ ...r, [meal.id]: event.target.checked }))}
                            className="size-4 accent-brand-green"
                          />
                          Remove
                        </label>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {heroIds.length === 0 && bannerMeals.length > 0 ? (
                <p className="mt-1 text-[0.65rem] text-muted">Showing the Specials, since no meals are ticked above.</p>
              ) : null}
            </div>

            <div className={heroMode === "meals" ? "opacity-60" : undefined}>
              <Field label="Headline" name="heroTitle" defaultValue={content.heroTitle} maxLength={L.heroTitle} textarea rows={2} note={heroMode === "meals" ? "Used only in “Your headline” mode, or if no meal can be shown." : "Press Enter to start a second line."} />
              <div className="mt-4">
                <Field label="Subtitle" name="heroSubtitle" defaultValue={content.heroSubtitle} maxLength={L.heroSubtitle} />
              </div>
            </div>
            <Field label="Button text" name="heroButtonLabel" defaultValue={content.heroButtonLabel} maxLength={L.heroButtonLabel} />
          </Section>

          <Section title="Delivery area" hint="The location pill in the header on phones.">
            <Field label="Area name" name="deliveryArea" defaultValue={content.deliveryArea} maxLength={L.deliveryArea} />
          </Section>

          <Section title="Promo strip" hint="The dark green strip below Popular Menu on the homepage.">
            <label className="flex items-center gap-3 rounded-xl bg-brand-cream/60 p-3">
              <input type="checkbox" name="bannerEnabled" defaultChecked={content.bannerEnabled} className="size-4 accent-brand-green" />
              <span className="text-sm font-semibold text-brand-green">Show the promo strip</span>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="White text" name="bannerTitle" defaultValue={content.bannerTitle} maxLength={L.bannerTitle} />
              <Field label="Green text" name="bannerHighlight" defaultValue={content.bannerHighlight} maxLength={L.bannerHighlight} />
            </div>
            <Field label="Small text" name="bannerText" defaultValue={content.bannerText} maxLength={L.bannerText} />
          </Section>
        </div>

        <div className="space-y-5">
          <Section title="Footer" hint="Shown at the bottom of every page.">
            <Field label="About text" name="aboutText" defaultValue={content.aboutText} maxLength={L.aboutText} textarea rows={4} note="{name} is replaced with your business name." />
            <Field label="Service points" name="servicePoints" defaultValue={content.servicePoints.join("\n")} textarea rows={4} note={`One per line, up to ${L.servicePoints}.`} />
            <Field label="Bottom tagline" name="footerTagline" defaultValue={content.footerTagline} maxLength={L.footerTagline} />
          </Section>

          <Section title="Login page" hint="The photo and words beside the customer login form.">
            <input type="hidden" name="loginImageUrl" value={content.loginImageUrl} />
            <div className="flex items-center gap-4">
              <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-brand-cream">
                {loginPreview.startsWith("blob:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={loginPreview} alt="" className="size-full object-cover" />
                ) : (
                  <Image src={loginPreview} alt="" fill sizes="96px" className="object-cover" />
                )}
              </div>
              <label className="block min-w-0 flex-1">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-green/60">Change photo</span>
                <input
                  type="file"
                  name="loginImage"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(event) => {
                    const file = takeImageFile(event.target);
                    if (file) setLoginPreview(URL.createObjectURL(file));
                  }}
                  className="mt-2 block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-brand-green file:px-4 file:py-2 file:text-xs file:font-semibold file:text-brand-white"
                />
              </label>
            </div>
            <Field label="Heading" name="loginTitle" defaultValue={content.loginTitle} maxLength={L.loginTitle} />
            <Field label="Text" name="loginText" defaultValue={content.loginText} maxLength={L.loginText} />
          </Section>

          <button type="submit" disabled={isPending} className={buttonStyles({ size: "lg", className: "w-full" })}>
            {isPending ? "Saving..." : "Save website content"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="rounded-brand border border-brand-green/10 bg-brand-white p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold text-brand-green">{title}</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  defaultValue,
  maxLength,
  textarea = false,
  rows = 3,
  note,
}: {
  label: string;
  name: string;
  defaultValue: string;
  maxLength?: number;
  textarea?: boolean;
  rows?: number;
  note?: string;
}) {
  const shared =
    "mt-1.5 w-full rounded-xl border border-brand-green/15 bg-brand-white px-3 text-sm text-brand-green placeholder:text-brand-green/30 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/15";
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-green/60">{label}</span>
      {textarea ? (
        <textarea name={name} defaultValue={defaultValue} maxLength={maxLength} rows={rows} className={`${shared} py-2.5`} />
      ) : (
        <input name={name} defaultValue={defaultValue} maxLength={maxLength} className={`${shared} h-11`} />
      )}
      {note ? <span className="mt-1 block text-[0.65rem] text-muted">{note}</span> : null}
    </label>
  );
}
