import type { Metadata } from "next";

import { CheckoutForm } from "@/app/(customer)/checkout/checkout-form";
import { Container } from "@/components/layout/container";
import { readCustomerProfile } from "@/lib/account/profile";
import { getCurrentUser } from "@/lib/auth";
import { getPublicBusinessProfile } from "@/lib/data/settings";
import { getStoreAvailability } from "@/lib/store/availability";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Eden Bites order.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [store, profile, user] = await Promise.all([
    getStoreAvailability(),
    getPublicBusinessProfile(),
    getCurrentUser(),
  ]);
  const saved = readCustomerProfile(user);
  const prefill = user
    ? {
        name: saved.fullName,
        email: user.email ?? "",
        phone: saved.phone,
        address: saved.address,
        area: saved.area,
        directions: saved.directions,
      }
    : undefined;

  return (
    <section className="bg-white">
      <Container className="px-4 pb-4 pt-2 sm:px-6">
        <CheckoutForm store={store} pickupInstructions={profile.pickupInstructions} prefill={prefill} />
      </Container>
    </section>
  );
}
