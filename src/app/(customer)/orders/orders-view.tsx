import Link from "next/link";
import { Headphones, ReceiptText } from "lucide-react";

export function OrdersView() {
  return (
    <div className="pb-2">
      <h1 className="mt-2 text-3xl font-extrabold text-[#14532D]">My Orders</h1>
      <p className="mt-1 text-sm text-gray-600">Your order confirmation is sent after checkout.</p>

      <div className="mt-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F4F6EE] text-[#14532D]">
          <ReceiptText className="size-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-gray-900">Order confirmation and reference</h2>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          After you place an order, you&apos;ll receive an acknowledgement and a confirmation page with your order reference. Keep that reference handy if you need support.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/menu" className="rounded-full bg-[#1E4620] px-5 py-3 text-sm font-bold text-white">Browse menu</Link>
          <Link href="/#contact" className="rounded-full border border-[#14532D] px-5 py-3 text-sm font-bold text-[#14532D]">Contact us</Link>
        </div>
      </div>

      <div className="mb-24 mt-4 flex items-center justify-between rounded-2xl bg-[#F4F6EE] p-3.5">
        <div className="flex items-center gap-3">
          <div className="border-r border-gray-300 pr-3">
            <Headphones className="size-5 text-[#14532D]" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#14532D]">Need Help?</p>
            <p className="text-xs text-gray-600">Contact our support team</p>
          </div>
        </div>
        <Link href="/#contact" className="rounded-full border border-[#14532D] bg-white px-4 py-2 text-xs font-bold text-[#14532D]">
          Get Support
        </Link>
      </div>
    </div>
  );
}
