import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { getPublicBusinessProfile } from "@/lib/data/settings";

import { OrdersView } from "./orders-view";

export const metadata: Metadata = {
  title: "My Orders",
  description: "Track and manage your orders.",
};

export default async function OrdersPage() {
  const { contact } = await getPublicBusinessProfile();

  return (
    <section className="bg-white">
      <Container className="px-4 pb-4 pt-2 sm:px-6">
        <OrdersView contact={contact} />
      </Container>
    </section>
  );
}
