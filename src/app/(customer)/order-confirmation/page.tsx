import type { Metadata } from "next";
import Link from "next/link";
import { Home, List } from "lucide-react";

import { Container } from "@/components/layout/container";
import { BackButton } from "@/components/ui/back-button";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

export default function OrderConfirmationPage() {
  return (
    <section className="relative overflow-hidden bg-white">
      <Container className="relative px-4 pb-16 pt-4 sm:px-6">
        <BackButton className="mb-6" />
        <div className="mx-auto max-w-md rounded-3xl border border-gray-100 bg-white p-6 text-center shadow-sm">
          <h1 className="text-2xl font-extrabold text-brand-green">Order received</h1>
          <p className="mt-2 text-sm text-gray-600">
            If you just placed an order, use the confirmation link shown after checkout to view its details.
          </p>
          <div className="mt-5 space-y-3">
            <Link href="/menu" className="flex w-full items-center justify-center gap-2.5 rounded-full bg-brand-green py-3.5 text-base font-bold text-white shadow-sm hover:bg-brand-green-hover">
              <List className="size-5" aria-hidden="true" /> Continue Shopping
            </Link>
            <Link href="/" className="flex w-full items-center justify-center gap-2.5 rounded-full border-[1.5px] border-brand-green bg-white py-3.5 text-base font-bold text-brand-green hover:bg-brand-cream-warm">
              <Home className="size-5 text-brand-green" aria-hidden="true" /> Back to Home
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
