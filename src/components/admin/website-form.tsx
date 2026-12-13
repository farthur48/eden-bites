"use client";

import { useActionState, useState, type ReactNode } from "react";
import Image from "next/image";

import {
  saveWebsiteContentAction,
  type WebsiteFormState,
} from "@/app/admin/(dashboard)/website/actions";
import { buttonStyles } from "@/components/ui/button";
import { SITE_CONTENT_LIMITS as L, type SiteContent } from "@/lib/site-content";
import { takeImageFile } from "@/lib/upload-limits";

const initialState: WebsiteFormState = { status: "idle" };

export function WebsiteForm({ content }: { content: SiteContent }) {
  const [state, formAction, isPending] = useActionState(saveWebsiteContentAction, initialState);
  const [loginPreview, setLoginPreview] = useState(content.loginImageUrl);

  return (
    <form action={formAction} className="space-y-5">
      {state.status === "error" ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          <Section title="Homepage banner" hint="The big green slide at the top of the homepage. Its photos come from meals marked “Feature on homepage”.">
            <Field label="Headline" name="heroTitle" defaultValue={content.heroTitle} maxLength={L.heroTitle} textarea rows={2} note="Press Enter to start a second line." />
            <Field label="Subtitle" name="heroSubtitle" defaultValue={content.heroSubtitle} maxLength={L.heroSubtitle} />
            <Field label="Button text" name="heroButtonLabel" defaultValue={content.heroButtonLabel} maxLength={L.heroButtonLabel} />
          </Section>

          <Section title="Delivery area" hint="The location pill in the header on phones.">
            <Field label="Area name" name="deliveryArea" defaultValue={content.deliveryArea} maxLength={L.deliveryArea} />
          </Section>

          <Section title="Promo strip" hint="The dark green strip below Popular Menu on the homepage.">
            <label className="flex items-center gap-3 rounded-xl bg-brand-cream/60 p-3">
              <input type="checkbox" name="bannerEnabled" defaultChecked={content.bannerEnabled} className="size-4 accent-[#174b20]" />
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
