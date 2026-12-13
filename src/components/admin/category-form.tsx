"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";

import {
  deleteCategoryAction,
  saveCategoryAction,
  type CategoryFormState,
} from "@/app/admin/(dashboard)/categories/actions";
import { buttonStyles } from "@/components/ui/button";
import { isAllowedImageUrl } from "@/lib/images";
import { takeImageFile } from "@/lib/upload-limits";

const initialState: CategoryFormState = { status: "idle" };

export type CategoryFormValues = {
  id: string;
  name: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
};

export function CategoryForm({
  category,
  nextSortOrder = 0,
  mealCount = 0,
}: {
  category?: CategoryFormValues;
  nextSortOrder?: number;
  mealCount?: number;
}) {
  const [state, formAction, isPending] = useActionState(saveCategoryAction, initialState);
  const [preview, setPreview] = useState<string | null>(
    category && isAllowedImageUrl(category.imageUrl) ? category.imageUrl : null,
  );
  const inputId = `category-image-${category?.id ?? "new"}`;

  return (
    <form action={formAction} className="flex flex-col gap-4 sm:flex-row sm:items-start">
      {category ? <input type="hidden" name="id" value={category.id} /> : null}
      <input type="hidden" name="imageUrl" value={category?.imageUrl ?? ""} />

      <label
        htmlFor={inputId}
        className="group relative flex size-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-brand-green/25 bg-brand-cream"
        title="Change picture"
      >
        {preview ? (
          // Blob previews are not supported by next/image, so use a plain img for them.
          preview.startsWith("blob:") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            <Image src={preview} alt="" fill sizes="96px" className="object-cover" />
          )
        ) : (
          <ImagePlus className="size-6 text-brand-green/40" aria-hidden="true" />
        )}
        <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-center text-[0.6rem] font-semibold uppercase tracking-wider text-white opacity-0 transition-opacity group-hover:opacity-100">
          Change
        </span>
        <input
          id={inputId}
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={(event) => {
            const file = takeImageFile(event.target);
            if (file) setPreview(URL.createObjectURL(file));
          }}
        />
      </label>

      <div className="min-w-0 flex-1 space-y-3">
        {state.status === "error" ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
            {state.message}
          </p>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-green/60">Name</span>
            <input
              name="name"
              required
              maxLength={40}
              defaultValue={category?.name ?? ""}
              placeholder="e.g. Drinks"
              className="mt-1.5 h-11 w-full rounded-xl border border-brand-green/15 bg-brand-white px-3 text-sm text-brand-green placeholder:text-brand-green/30 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/15"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-green/60">Order</span>
            <input
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={category?.sortOrder ?? nextSortOrder}
              className="mt-1.5 h-11 w-full rounded-xl border border-brand-green/15 bg-brand-white px-3 text-sm text-brand-green focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/15"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-brand-green">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={category?.isActive ?? true}
              className="size-4 accent-brand-green"
            />
            Show on website
          </label>
          <span className="flex-1" />
          {category ? (
            <button
              type="submit"
              formAction={deleteCategoryAction}
              formNoValidate
              onClick={(event) => {
                const note = mealCount > 0 ? ` Its ${mealCount} meal${mealCount === 1 ? "" : "s"} will stay on the menu without a category.` : "";
                if (!window.confirm(`Delete the "${category.name}" category?${note}`)) event.preventDefault();
              }}
              className={buttonStyles({ variant: "ghost", size: "sm", className: "text-red-700 hover:bg-red-50" })}
            >
              Delete
            </button>
          ) : null}
          <button type="submit" disabled={isPending} className={buttonStyles({ size: "sm" })}>
            {isPending ? "Saving..." : category ? "Save" : "Add category"}
          </button>
        </div>
        <p className="text-[0.65rem] text-muted">Tap the circle to upload a picture (JPG, PNG, WebP; up to 5 MB). Lower order numbers show first.</p>
      </div>
    </form>
  );
}
