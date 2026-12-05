import Image from "next/image";
import Link from "next/link";

import type { MenuCategory } from "@/lib/menu/types";

export function CategoryShortcuts({ categories }: { categories: MenuCategory[] }) {
  if (categories.length === 0) return null;
  return (
    <div className="flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/menu?category=${encodeURIComponent(cat.slug)}`}
          className="flex min-w-[4.5rem] flex-1 flex-col items-center justify-center rounded-2xl border border-[#14532D]/10 bg-[#F4F6EE] px-1.5 py-3 text-center shadow-sm transition-all hover:border-[#14532D]/20 hover:shadow-md"
        >
          <span className="relative flex size-10 items-center justify-center overflow-hidden rounded-full bg-white">
            <Image src={cat.imageUrl} alt="" fill sizes="40px" className="object-cover" />
          </span>
          <span className="mt-1.5 whitespace-nowrap text-[13px] font-semibold text-gray-900">{cat.name}</span>
        </Link>
      ))}
    </div>
  );
}
