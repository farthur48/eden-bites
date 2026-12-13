import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, ClipboardList, Headphones, LogOut, MapPin, Phone } from "lucide-react";

import { OrderAgainButton } from "@/app/(customer)/account/order-again-button";
import { STATUS } from "@/app/(customer)/orders/orders-view";
import { Container } from "@/components/layout/container";
import { getInitials, readCustomerProfile } from "@/lib/account/profile";
import { buildReorder } from "@/lib/account/reorder";
import { getCurrentUser } from "@/lib/auth";
import { getLastCustomerOrder } from "@/lib/data/customer-orders";
import { formatDateTime, formatGhs } from "@/lib/format";
import { getMenuProducts } from "@/lib/menu/catalog";
import { customerLogoutAction } from "@/app/(customer)/login/actions";

export const metadata: Metadata = {
  title: "Account",
  description: "Your Eden Bites account and profile.",
};

export const dynamic = "force-dynamic";

const ROW = "flex items-center gap-3.5 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const [lastOrder, menu] = await Promise.all([getLastCustomerOrder(user.id), getMenuProducts()]);
  const profile = readCustomerProfile(user);
  const email = user.email ?? "";
  const displayName = profile.fullName || email.split("@")[0] || "Customer";
  const reorder = lastOrder ? buildReorder(lastOrder.lines, menu.products) : null;
  const addressLine = [profile.address, profile.area].filter(Boolean).join(", ");

  return (
    <section className="bg-white">
      <Container className="max-w-xl px-4 pb-28 pt-4 sm:px-6">
        <h1 className="sr-only">Your account</h1>

        {/* Profile */}
        <Link href="/account/edit" className="flex items-center gap-3.5 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-green text-lg font-extrabold text-white">
            {getInitials(profile.fullName, email)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-lg font-extrabold text-gray-900">{displayName}</span>
            <span className="block truncate text-xs text-gray-600">{email}</span>
            <span className="mt-0.5 flex items-center gap-1 text-xs text-gray-600">
              <Phone className="size-3" aria-hidden="true" />
              {profile.phone || <span className="font-semibold text-brand-green">Add your phone number</span>}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-brand-cream-warm px-3 py-1.5 text-xs font-bold text-gray-800">Edit</span>
        </Link>

        {/* Last order */}
        {lastOrder ? (
          <div className="mt-4 rounded-3xl bg-gradient-to-br from-brand-green to-brand-green-soft p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-white/70">Your last order</p>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS[lastOrder.status].className}`}>
                {STATUS[lastOrder.status].label}
              </span>
            </div>
            <p className="mt-2 line-clamp-2 text-base font-bold leading-snug">
              {lastOrder.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}
            </p>
            <p className="mt-1 text-xs text-white/70">
              {formatDateTime(lastOrder.createdAt)} · {formatGhs(lastOrder.totalPesewas)}
              {lastOrder.deliveryFeePending ? " + delivery" : ""}
            </p>
            {reorder && reorder.skipped > 0 ? (
              <p className="mt-2 text-xs text-brand-lime">
                {reorder.items.length > 0
                  ? "Some items from this order aren't available right now."
                  : "These items aren't available right now."}
              </p>
            ) : null}
            <div className="mt-3 flex items-center gap-2">
              {reorder && reorder.items.length > 0 ? <OrderAgainButton items={reorder.items} /> : null}
              <Link
                href={`/order/${lastOrder.reference}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/30 px-4 py-2 text-xs font-bold text-white hover:bg-white/10"
              >
                View order <ChevronRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-3xl bg-brand-cream-warm p-4">
            <div>
              <p className="text-sm font-bold text-gray-900">No orders yet</p>
              <p className="text-xs text-gray-600">Your orders will show up here.</p>
            </div>
            <Link href="/menu" className="shrink-0 rounded-full bg-brand-green px-4 py-2 text-xs font-bold text-white hover:bg-brand-green-hover">
              Browse menu
            </Link>
          </div>
        )}

        {/* Links */}
        <nav className="mt-5 space-y-2.5" aria-label="Account menu">
          <Link href="/account/edit" className={ROW}>
            <MapPin className="size-5 shrink-0 text-brand-green" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-gray-900">Delivery address</span>
              <span className="block truncate text-xs text-gray-500">{addressLine || "Add an address to speed up checkout"}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-gray-400" aria-hidden="true" />
          </Link>
          <Link href="/orders" className={ROW}>
            <ClipboardList className="size-5 shrink-0 text-brand-green" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-gray-900">My orders</span>
              <span className="block text-xs text-gray-500">See all your past orders</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-gray-400" aria-hidden="true" />
          </Link>
          <Link href="/contact" className={ROW}>
            <Headphones className="size-5 shrink-0 text-brand-green" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-gray-900">Help &amp; support</span>
              <span className="block text-xs text-gray-500">Call or message us about an order</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-gray-400" aria-hidden="true" />
          </Link>
        </nav>

        <form action={customerLogoutAction} className="mt-5">
          <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50">
            <LogOut className="size-4" aria-hidden="true" /> Log out
          </button>
        </form>
      </Container>
    </section>
  );
}
