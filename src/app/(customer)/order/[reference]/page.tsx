import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Check, Headphones, Home, Info, List, MessageCircle, Phone } from "lucide-react";

import { Container } from "@/components/layout/container";
import { getPublicBusinessProfile } from "@/lib/data/settings";
import { formatDateTime, formatGhs, formatOptionLabel, formatOrderStatus, formatPaymentMethod } from "@/lib/format";
import { getOrderConfirmation } from "@/lib/orders/service";
import { phoneHref, smsHref } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

export default async function OrderReferencePage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const [confirmation, profile] = await Promise.all([
    getOrderConfirmation(reference),
    getPublicBusinessProfile(),
  ]);
  if (!confirmation) notFound();
  const { contact } = profile;

  const orderLabel = confirmation.orderNumber || confirmation.reference;
  const feePending = confirmation.fulfilmentMethod === "delivery" && confirmation.deliveryFeeStatus === "pending";
  const deliveryFeeDisplay =
    confirmation.fulfilmentMethod === "pickup"
      ? "Not required"
      : confirmation.deliveryFeePesewas === null
        ? "To be confirmed"
        : formatGhs(confirmation.deliveryFeePesewas);
  const totalDisplay = feePending
    ? `${formatGhs(confirmation.subtotalPesewas)} + delivery`
    : formatGhs(confirmation.totalPesewas);

  return (
    <section className="relative overflow-hidden bg-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-10 h-56 w-56 rounded-full bg-[#F2F8E4]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-44 h-52 w-52 rounded-[45%] bg-[#F2F8E4]" />
      <Container className="relative px-4 pb-6 pt-2 sm:px-6">
        <div className="mb-5 mt-2 flex flex-col items-center text-center">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#A3E635] ring-8 ring-[#EBF5D6]">
              <Check className="size-10 text-[#14532D]" strokeWidth={3.2} />
            </div>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-[#14532D]">Order Received!</h1>
          <p className="mt-1.5 max-w-sm text-sm leading-snug text-gray-600">
            Thank you for choosing Eden Bites. Your order has been received successfully. Our team will contact you shortly to confirm your order.
          </p>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-extrabold text-gray-900 break-all">Order #{orderLabel}</p>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#A3E635] bg-[#EBF5D6] px-3 py-1 text-xs font-bold text-[#14532D]">
              {formatOrderStatus(confirmation.status)}
            </span>
          </div>

          <div className="mt-2.5 space-y-1.5 border-b border-gray-100 pb-3.5 text-xs text-gray-700">
            <p className="flex items-center gap-2"><Calendar className="size-4 text-gray-500" aria-hidden="true" /> <span className="text-gray-500">Order Date</span> <span className="font-bold text-gray-900">{formatDateTime(confirmation.createdAt)}</span></p>
            <p><span className="text-gray-500">Fulfilment:</span> <span className="font-semibold text-gray-900 capitalize">{confirmation.fulfilmentMethod}</span></p>
            <p><span className="text-gray-500">Payment:</span> <span className="font-semibold text-gray-900">{formatPaymentMethod(confirmation.paymentMethod)}</span></p>
            {confirmation.fulfilmentMethod === "delivery" && confirmation.address ? (
              <p><span className="text-gray-500">Deliver to:</span> <span className="font-semibold text-gray-900">{confirmation.address}{confirmation.area ? `, ${confirmation.area}` : ""}</span></p>
            ) : null}
          </div>

          <div className="divide-y divide-gray-100">
            {confirmation.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex items-start justify-between gap-3 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-gray-900">{item.productName}</p>
                  {item.options.length > 0 ? (
                    <p className="mt-0.5 text-xs text-gray-500">{item.options.map((o) => formatOptionLabel(o.optionName, o.quantity)).join(", ")}</p>
                  ) : null}
                  <p className="mt-1 text-sm font-extrabold text-[#15803D]">{formatGhs(item.lineTotalPesewas)}</p>
                </div>
                <p className="text-sm font-bold text-gray-900">x{item.quantity}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-gray-100 pt-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Subtotal</span>
              <span className="font-bold text-gray-900">{formatGhs(confirmation.subtotalPesewas)}</span>
            </div>
            {confirmation.discountPesewas > 0 ? (
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Discount{confirmation.promoCode ? ` (${confirmation.promoCode})` : ""}</span>
                <span className="font-bold text-[#15803D]">-{formatGhs(confirmation.discountPesewas)}</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-gray-700">Delivery Fee <Info className="size-3.5 text-gray-500" aria-hidden="true" /></span>
              <span className="font-bold text-gray-900">{deliveryFeeDisplay}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F4F6EE] px-3.5 py-2.5">
            <span className="text-base font-extrabold text-[#14532D]">Total</span>
            <span className="text-lg font-extrabold text-[#15803D]">{totalDisplay}</span>
          </div>

        </div>

        <div className="mt-4 space-y-3">
          <Link href="/menu" className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1E4620] py-3.5 text-base font-bold text-white shadow-sm hover:bg-[#143D1D]">
            <List className="size-5" aria-hidden="true" /> Continue Shopping
          </Link>
          <Link href="/" className="flex w-full items-center justify-center gap-2.5 rounded-full border-[1.5px] border-[#14532D] bg-white py-3.5 text-base font-bold text-[#14532D] hover:bg-[#F4F6EE]">
            <Home className="size-5 text-[#14532D]" aria-hidden="true" /> Back to Home
          </Link>
        </div>

        <div className="mt-4 mb-24 rounded-2xl bg-[#F4F6EE] p-3.5">
          <div className="flex items-center gap-3">
            <div className="border-r border-gray-300 pr-3">
              <Headphones className="size-5 text-[#14532D]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#14532D]">Need Help?</p>
              <p className="text-xs text-gray-600">Contact our support team</p>
            </div>
          </div>
          {(contact.sms || contact.phone) ? (
            <div className="mt-3 flex flex-wrap gap-2 pl-[calc(1.25rem+0.75rem+1px)]">
              {contact.sms ? (
                <a href={smsHref(contact.sms)} className="inline-flex items-center gap-1.5 rounded-full border border-[#14532D] bg-white px-4 py-2 text-xs font-bold text-[#14532D]">
                  <MessageCircle className="size-3.5" aria-hidden="true" />
                  Message
                </a>
              ) : null}
              {contact.phone ? (
                <a href={phoneHref(contact.phone)} className="inline-flex items-center gap-1.5 rounded-full border border-[#14532D] bg-white px-4 py-2 text-xs font-bold text-[#14532D]">
                  <Phone className="size-3.5" aria-hidden="true" />
                  Call
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
