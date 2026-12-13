"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/auth";
import { hasPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type ProfileFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"fullName" | "phone", string>>;
};

function field(formData: FormData, name: string, max: number) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function updateProfileAction(
  _previous: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  if (!hasPublicEnv()) return { status: "error", message: "Accounts are not available right now." };
  const user = await getCurrentUser();
  if (!user) return { status: "error", message: "Please log in again to update your profile." };

  const fullName = field(formData, "fullName", 120);
  const phone = field(formData, "phone", 30);
  const fieldErrors: ProfileFormState["fieldErrors"] = {};

  if (fullName.length < 2) fieldErrors.fullName = "Enter your name.";
  if (phone && !/^\+?[\d\s-]{9,16}$/.test(phone)) fieldErrors.phone = "Enter a valid phone number, e.g. 0541234567.";
  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    data: {
      full_name: fullName,
      phone,
      delivery_address: field(formData, "address", 200),
      delivery_area: field(formData, "area", 120),
      delivery_directions: field(formData, "directions", 200),
    },
  });

  if (error) return { status: "error", message: "Your profile could not be saved. Please try again." };

  revalidatePath("/account");
  return { status: "success", message: "Profile saved." };
}
