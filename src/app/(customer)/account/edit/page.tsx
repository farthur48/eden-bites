import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { ProfileForm } from "@/app/(customer)/account/edit/profile-form";
import { Container } from "@/components/layout/container";
import { readCustomerProfile } from "@/lib/account/profile";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Edit profile",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function EditProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account/edit");

  return (
    <section className="bg-white">
      <Container className="max-w-xl px-4 pb-28 pt-4 sm:px-6">
        <div className="mb-5 flex items-center gap-3">
          <Link
            href="/account"
            aria-label="Back to account"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-cream-warm text-gray-800"
          >
            <ChevronLeft className="size-5" />
          </Link>
          <h1 className="text-xl font-extrabold text-gray-900">Edit profile</h1>
        </div>
        <ProfileForm profile={readCustomerProfile(user)} email={user.email ?? ""} />
      </Container>
    </section>
  );
}
