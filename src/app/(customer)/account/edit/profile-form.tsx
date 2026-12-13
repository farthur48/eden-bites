"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CheckCircle2, Home, MapPin, Navigation, Phone, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { updateProfileAction, type ProfileFormState } from "@/app/(customer)/account/actions";
import type { CustomerProfile } from "@/lib/account/profile";
import { cn } from "@/lib/utils";

const initialState: ProfileFormState = { status: "idle" };

function Field({
  icon: Icon,
  label,
  error,
  ...input
}: { icon: LucideIcon; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-gray-700">{label}</span>
      <div className={cn("flex items-center gap-3 rounded-2xl border bg-white px-4 py-3.5 text-sm", error ? "border-red-400" : "border-gray-200")}>
        <Icon className="size-4 shrink-0 text-gray-500" aria-hidden="true" />
        <input {...input} className="w-full bg-transparent text-gray-900 outline-none placeholder:text-gray-400" />
      </div>
      {error ? <span className="mt-1 block text-xs text-red-700">{error}</span> : null}
    </label>
  );
}

export function ProfileForm({ profile, email }: { profile: CustomerProfile; email: string }) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);
  const errors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="space-y-6">
      {state.status !== "idle" && state.message ? (
        <p
          role="status"
          className={cn(
            "flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold",
            state.status === "success" ? "bg-brand-green-tint text-brand-green" : "bg-red-50 text-red-700",
          )}
        >
          {state.status === "success" ? <CheckCircle2 className="size-4" aria-hidden="true" /> : null}
          {state.message}
        </p>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-gray-900">Your details</h2>
        <Field icon={User} label="Full name" name="fullName" autoComplete="name" defaultValue={profile.fullName} required error={errors?.fullName} />
        <Field icon={Phone} label="Phone number" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="e.g. 0541234567" defaultValue={profile.phone} error={errors?.phone} />
        <p className="text-xs text-gray-500">Email: {email}</p>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-bold text-gray-900">Delivery address</h2>
          <p className="text-xs text-gray-500">Saved here, it&apos;s filled in for you at checkout.</p>
        </div>
        <Field icon={Home} label="Address" name="address" autoComplete="street-address" placeholder="e.g. El-Kwab hostel, room 12" defaultValue={profile.address} />
        <Field icon={MapPin} label="Area / neighbourhood" name="area" placeholder="e.g. Ayeduase" defaultValue={profile.area} />
        <Field icon={Navigation} label="Directions (optional)" name="directions" placeholder="e.g. Opposite the pharmacy" defaultValue={profile.directions} />
      </section>

      <div className="flex gap-3">
        <Link href="/account" className="flex-1 rounded-full border border-gray-200 px-5 py-3 text-center text-sm font-bold text-gray-800">
          Back
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="flex-[2] rounded-full bg-brand-green px-5 py-3 text-sm font-bold text-white hover:bg-brand-green-hover disabled:opacity-60"
        >
          {isPending ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
