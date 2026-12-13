import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Check, Headphones, Home, Info, List, MessageCircle, Phone, ReceiptText, RefreshCw, XCircle } from "lucide-react";

import { Container } from "@/components/layout/container";
import { getCurrentUser } from "@/lib/auth";
import { getPublicBusinessProfile } from "@/lib/data/settings";
import { formatDateTime, formatGhs, formatOptionLabel, formatPaymentMethod } from "@/lib/format";
import type { OrderStatus } from "@/lib/orders/types";
import { getOrderConfirmation } from "@/lib/orders/service";
import { phoneHref, smsHref, whatsappChatHref } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { BackButton } from "@/components/ui/back-button";
import { ORDER_STATUS_STYLE } from "@/lib/orders/status-style";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";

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
  const [confirmation, profile, user] = await Promise.all([
    getOrderConfirmation(reference),
    getPublicBusinessProfile(),
    getCurrentUser(),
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
  const whatsapp = whatsappChatHref(contact.sms ?? contact.phone, `Hi Eden Bites, about my order ${orderLabel}`);
  const totalDisplay = feePending
    ? `${formatGhs(confirmation.subtotalPesewas)} + delivery`
    : formatGhs(confirmation.totalPesewas);

  return (
    <section className="relative overflow-hidden bg-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-10 h-56 w-56 rounded-full bg-brand-green-wash" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-44 h-52 w-52 rounded-[45%] bg-brand-green-wash" />
      <Container className="relative px-4 pb-6 pt-2 sm:px-6">
        <BackButton fallbackHref={user ? "/orders" : "/"} className="mt-2" />
        <div className="mb-5 mt-1 flex flex-col items-center text-center">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-lime ring-8 ring-brand-green-tint">
              <Check className="size-10 text-brand-green" strokeWidth={3.2} />
            </div>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-brand-green">Order Received!</h1>
          <p className="mt-1.5 max-w-sm text-sm leading-snug text-gray-600">
            Thank you for choosing Eden Bites. Your order has been received successfully. Our team will contact you shortly to confirm your order.
          </p>
        </div>

        <OrderProgress status={confirmation.status} pickup={confirmation.fulfilmentMethod === "pickup"} />

        <div className="mt-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-lg font-extrabold text-gray-900 break-all">Order #{orderLabel}</p>
            <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${ORDER_STATUS_STYLE[confirmation.status]}`}>
              {statusLabel(confirmation.status, confirmation.fulfilmentMethod)}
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
                  {groupOptions(item.options).map((line) => (
                    <p key={line} className="mt-0.5 text-xs text-gray-500">{line}</p>
                  ))}
                  <p className="mt-1 text-sm font-extrabold text-brand-green">{formatGhs(item.lineTotalPesewas)}</p>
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
                <span className="font-bold text-brand-green">-{formatGhs(confirmation.discountPesewas)}</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-gray-700">Delivery Fee <Info className="size-3.5 text-gray-500" aria-hidden="true" /></span>
              <span className="font-bold text-gray-900">{deliveryFeeDisplay}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-cream-warm px-3.5 py-2.5">
            <span className="text-base font-extrabold text-brand-green">Total</span>
            <span className="text-lg font-extrabold text-brand-green">{totalDisplay}</span>
          </div>

        </div>

        <div className="mt-4 space-y-3">
          {user ? (
            <Link href="/orders" className="flex w-full items-center justify-center gap-2.5 rounded-full bg-brand-lime py-3.5 text-base font-bold text-brand-green shadow-sm hover:bg-brand-lime-deep">
              <ReceiptText className="size-5" aria-hidden="true" /> View my orders
            </Link>
          ) : null}
          <Link href="/menu" className="flex w-full items-center justify-center gap-2.5 rounded-full bg-brand-green py-3.5 text-base font-bold text-white shadow-sm hover:bg-brand-green-hover">
            <List className="size-5" aria-hidden="true" /> Continue Shopping
          </Link>
          <Link href="/" className="flex w-full items-center justify-center gap-2.5 rounded-full border-[1.5px] border-brand-green bg-white py-3.5 text-base font-bold text-brand-green hover:bg-brand-cream-warm">
            <Home className="size-5 text-brand-green" aria-hidden="true" /> Back to Home
          </Link>
        </div>

        <div className="mt-4 mb-24 rounded-2xl bg-brand-cream-warm p-3.5">
          <div className="flex items-center gap-3">
            <div className="border-r border-gray-300 pr-3">
              <Headphones className="size-5 text-brand-green" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-brand-green">Need Help?</p>
              <p className="text-xs text-gray-600">Contact our support team</p>
            </div>
          </div>
          {(contact.sms || contact.phone) ? (
            <div className="mt-3 flex flex-wrap gap-2 pl-[calc(1.25rem+0.75rem+1px)]">
              {contact.sms ? (
                <a href={smsHref(contact.sms)} className="inline-flex items-center gap-1.5 rounded-full border border-brand-green bg-white px-4 py-2 text-xs font-bold text-brand-green">
                  <MessageCircle className="size-3.5" aria-hidden="true" />
                  Message
                </a>
              ) : null}
              {whatsapp ? (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-brand-green bg-white px-4 py-2 text-xs font-bold text-brand-green">
                  <WhatsAppIcon />
                  WhatsApp
                </a>
              ) : null}
              {contact.phone ? (
                <a href={phoneHref(contact.phone)} className="inline-flex items-center gap-1.5 rounded-full border border-brand-green bg-white px-4 py-2 text-xs font-bold text-brand-green">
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

function statusLabel(status: OrderStatus, fulfilment: string): string {
  switch (status) {
    case "new":
      return "Received";
    case "preparing":
      return "Preparing";
    case "out_for_delivery":
      return fulfilment === "pickup" ? "Ready for pickup" : "Out for delivery";
    case "completed":
      return fulfilment === "pickup" ? "Collected" : "Delivered";
    case "cancelled":
      return "Cancelled";
    default:
      return "Received";
  }
}

const STEP_ORDER: OrderStatus[] = ["new", "preparing", "out_for_delivery", "completed"];

function OrderProgress({ status, pickup }: { status: OrderStatus; pickup: boolean }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-3.5">
        <XCircle className="mt-0.5 size-5 shrink-0 text-red-700" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold text-red-900">This order was cancelled</p>
          <p className="mt-0.5 text-xs text-red-800">If that&apos;s unexpected, contact us below and we&apos;ll sort it out.</p>
        </div>
      </div>
    );
  }

  const labels = pickup
    ? ["Received", "Preparing", "Ready", "Collected"]
    : ["Received", "Preparing", "On the way", "Delivered"];
  const current = Math.max(0, STEP_ORDER.indexOf(status));
  const done = status === "completed";

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-900">Order progress</h2>
        {!done ? (
          <a href="" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-green">
            <RefreshCw className="size-3.5" aria-hidden="true" /> Refresh
          </a>
        ) : null}
      </div>
      <ol className="mt-4 grid grid-cols-4" aria-label="Order progress">
        {labels.map((label, i) => {
          const reached = i <= current;
          const isCurrent = i === current && !done;
          return (
            <li key={label} className="relative flex flex-col items-center text-center" aria-current={isCurrent ? "step" : undefined}>
              {i > 0 ? (
                <span
                  aria-hidden="true"
                  className={cn("absolute right-1/2 top-3.5 h-[3px] w-full -translate-y-1/2", i <= current ? "bg-brand-green" : "bg-gray-200")}
                />
              ) : null}
              <span
                className={cn(
                  "relative z-10 flex size-7 items-center justify-center rounded-full text-xs font-bold",
                  reached ? "bg-brand-green text-white" : "border-2 border-gray-200 bg-white text-gray-400",
                  isCurrent && "ring-4 ring-brand-gold/60",
                )}
              >
                {reached && !isCurrent ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : i + 1}
              </span>
              <span className={cn("mt-1.5 text-[11px] leading-tight", reached ? "font-bold text-gray-900" : "font-medium text-gray-500")}>
                {label}
              </span>
              <span className="sr-only">{reached ? (isCurrent ? " (current step)" : " (done)") : " (not yet)"}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-center text-xs text-gray-600">
        {done
          ? pickup ? "Collected. Enjoy your meal!" : "Delivered. Enjoy your meal!"
          : status === "new"
            ? "We've got your order and will confirm it with you shortly."
            : status === "preparing"
              ? "The kitchen is preparing your food."
              : pickup
                ? "Your order is ready to collect."
                : "Your food is on its way."}
      </p>
    </div>
  );
}

/** One line per option group: "Add extras: Banku, 2× Kelewele". */
function groupOptions(options: Array<{ groupName?: string | null; optionName: string; quantity: number }>): string[] {
  const groups = new Map<string, string[]>();
  for (const o of options) {
    const key = o.groupName?.trim() || "";
    const list = groups.get(key) ?? [];
    list.push(formatOptionLabel(o.optionName, o.quantity));
    groups.set(key, list);
  }
  return [...groups].map(([group, names]) => (group ? `${group}: ${names.join(", ")}` : names.join(", ")));
}

/** wa.me link from a Ghanaian number (0XX… or 233XX…); null if it doesn't look like one. */
