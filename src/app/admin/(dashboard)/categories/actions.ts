"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import { deleteCategory, saveCategory } from "@/lib/data/categories";
import { uploadMenuImage } from "@/lib/data/menu-admin";
import { isAllowedImageUrl } from "@/lib/images";

export type CategoryFormState =
  | { status: "idle" }
  | { status: "error"; message: string };

function revalidateStorefront() {
  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/menu");
}

export async function saveCategoryAction(
  _previous: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireAdmin();

  const id = readText(formData.get("id"), 80) || undefined;
  const name = readText(formData.get("name"), 40);
  if (name.length < 2) return { status: "error", message: "Enter a category name." };

  const slug = slugify(name);
  if (!slug) return { status: "error", message: "Use letters or numbers in the category name." };

  let imageUrl = readText(formData.get("imageUrl"), 1000);
  if (imageUrl && !isAllowedImageUrl(imageUrl)) imageUrl = "";

  const image = formData.get("image");
  if (image instanceof File && image.size > 0) {
    const upload = await uploadMenuImage(image, "categories");
    if (!upload.ok) return { status: "error", message: upload.message };
    imageUrl = upload.url;
  }

  const sortOrder = Number(formData.get("sortOrder"));
  const saved = await saveCategory({
    id,
    name,
    slug,
    imageUrl: imageUrl || null,
    sortOrder: Number.isFinite(sortOrder) ? Math.max(0, Math.round(sortOrder)) : 0,
    isActive: formData.get("isActive") === "on",
  });
  if (!saved.ok) return { status: "error", message: saved.message };

  revalidateStorefront();
  redirect(`/admin/categories?saved=${id ? "updated" : "created"}`);
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = readText(formData.get("id"), 80);
  const result = id ? await deleteCategory(id) : { ok: false };
  revalidateStorefront();
  redirect(`/admin/categories?saved=${result.ok ? "deleted" : "error"}`);
}

function readText(value: FormDataEntryValue | null, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
