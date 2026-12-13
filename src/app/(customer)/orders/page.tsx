import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { getCurrentUser } from "@/lib/auth";
import { getCustomerOrders } from "@/lib/data/customer-orders";
import { getPublicBusinessProfile } from "@/lib/data/settings";

import { OrdersView } from "./orders-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders",
  description: "Your Eden Bites order history.",
  robots: { index: false, follow: false },
};

export default async function OrdersPage() {
  const [{ contact }, user] = await Promise.all([getPublicBusinessProfile(), getCurrentUser()]);
  const history = user ? await getCustomerOrders(user.id) : null;

  return (
    <section className="bg-white">
      <Container className="px-4 pb-4 pt-2 sm:px-6">
        <OrdersView contact={contact} signedIn={Boolean(user)} history={history} />
      </Container>
    </section>
  );
}
