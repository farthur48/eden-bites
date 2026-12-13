import Link from "next/link";
import { ChevronRight, Headphones, LogIn, MessageCircle, Phone, ReceiptText } from "lucide-react";

import { buttonStyles } from "@/components/ui/button";
import type { CustomerOrdersResult, CustomerOrderSummary } from "@/lib/data/customer-orders";
import { formatDateTime, formatGhs } from "@/lib/format";
import { ORDER_STATUS_STYLE } from "@/lib/orders/status-style";
import type { OrderStatus } from "@/lib/orders/types";
import { phoneHref, smsHref, type ContactDetails } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { BackButton } from "@/components/ui/back-button";

export const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  new: { label: "Received", className: ORDER_STATUS_STYLE.new },
  preparing: { label: "Preparing", className: ORDER_STATUS_STYLE.preparing },
  out_for_delivery: { label: "Out for delivery", className: ORDER_STATUS_STYLE.out_for_delivery },
  completed: { label: "Completed", className: ORDER_STATUS_STYLE.completed },
  cancelled: { label: "Cancelled", className: ORDER_STATUS_STYLE.cancelled },
};

export function OrdersView({
  contact,
  signedIn,
  history,
}: {
  contact: ContactDetails;
  signedIn: boolean;
  history: CustomerOrdersResult | null;
}) {
  return (
    <div className="pb-2">
      <div className="mt-2 flex items-center gap-3">
        <BackButton fallbackHref="/account" />
        <h1 className="text-2xl font-extrabold text-gray-900 lg:text-3xl">My Orders</h1>
      </div>

      {!signedIn ? (
        <SignedOut />
      ) : history?.status === "error" ? (
        <Notice
          title="We couldn't load your orders"
          body="Please refresh the page in a moment. If it keeps happening, contact us below."
        />
      ) : history && history.orders.length > 0 ? (
        <>
          <p className="mt-1 text-sm text-gray-600">
            {history.orders.length === 1 ? "1 order" : `${history.orders.length} orders`}, newest first.
          </p>
          <ul className="mt-4 space-y-3">
            {history.orders.map((order) => (
              <li key={order.reference}>
                <OrderCard order={order} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Notice
          title="No orders yet"
          body="Orders you place while logged in will show up here, with their status."
          action={
            <Link href="/menu" className={buttonStyles({ variant: "accent" })}>
              Browse menu
            </Link>
          }
        />
      )}

      <HelpBox contact={contact} />
    </div>
  );
}

function OrderCard({ order }: { order: CustomerOrderSummary }) {
  const status = STATUS[order.status] ?? STATUS.new;
  const shown = order.items.slice(0, 3);
  const more = order.items.length - shown.length;

  return (
    <Link
      href={`/order/${encodeURIComponent(order.reference)}`}
      className="group block rounded-3xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-gray-500">{formatDateTime(order.createdAt)}</p>
          <p className="mt-0.5 truncate text-xs font-semibold text-gray-700">{order.orderNumber}</p>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-bold", status.className)}>
          {status.label}
        </span>
      </div>

      <p className="mt-3 text-sm font-semibold text-gray-900">
        {shown.map((item) => `${item.quantity}x ${item.name}`).join(", ")}
        {more > 0 ? <span className="font-normal text-gray-500">{` + ${more} more`}</span> : null}
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
        <p className="text-sm">
          <span className="font-extrabold text-brand-green">{formatGhs(order.totalPesewas)}</span>
          {order.deliveryFeePending ? <span className="text-gray-500"> + delivery</span> : null}
          <span className="text-gray-500"> · {order.fulfilmentMethod === "pickup" ? "Pickup" : "Delivery"}</span>
        </p>
        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-green">
          Details
          <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

function SignedOut() {
  return (
    <Notice
      icon={<LogIn className="size-6" aria-hidden="true" />}
      title="Log in to see your orders"
      body="Your order history is saved to your account. Orders placed as a guest still get a confirmation page with their reference."
      action={
        <>
          <Link href="/login?next=/orders" className={buttonStyles({ variant: "accent" })}>
            Log in
          </Link>
          <Link href="/menu" className={buttonStyles({ variant: "outline" })}>
            Browse menu
          </Link>
        </>
      }
    />
  );
}

function Notice({
  title,
  body,
  action,
  icon,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mt-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-cream-warm text-brand-green">
        {icon ?? <ReceiptText className="size-6" aria-hidden="true" />}
      </div>
      <h2 className="mt-4 text-lg font-bold text-gray-900">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-gray-600">{body}</p>
      {action ? <div className="mt-4 flex flex-wrap gap-3">{action}</div> : null}
    </div>
  );
}

function HelpBox({ contact }: { contact: ContactDetails }) {
  return (
    <div className="mb-24 mt-4 rounded-2xl bg-brand-cream-warm p-3.5">
      <div className="flex items-center gap-3">
        <div className="border-r border-gray-300 pr-3">
          <Headphones className="size-5 text-brand-green" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-bold text-brand-green">Need Help?</p>
          <p className="text-xs text-gray-600">Contact our support team</p>
        </div>
      </div>
      {contact.sms || contact.phone ? (
        <div className="mt-3 flex flex-wrap gap-2 pl-[calc(1.25rem+0.75rem+1px)]">
          {contact.sms ? (
            <a href={smsHref(contact.sms)} className="inline-flex items-center gap-1.5 rounded-full border border-brand-green bg-white px-4 py-2 text-xs font-bold text-brand-green">
              <MessageCircle className="size-3.5" aria-hidden="true" />
              Message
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
  );
}
