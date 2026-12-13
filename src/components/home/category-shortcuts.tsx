import Image from "next/image";
import Link from "next/link";

import type { MenuCategory } from "@/lib/menu/types";

/**
 * Home page category shortcuts: big round food photos with the name below,
 * spread evenly across the row (scrolls sideways if there are more than fit).
 */
export function CategoryShortcuts({ categories }: { categories: MenuCategory[] }) {
  if (categories.length === 0) return null;
  return (
    <nav aria-label="Menu categories">
      <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {categories.map((cat) => (
          <li key={cat.id} className="min-w-16 flex-1">
            <Link
              href={`/menu?category=${encodeURIComponent(cat.slug)}`}
              className="group flex flex-col items-center rounded-2xl px-1 py-1.5 text-center"
            >
              <span className="relative size-14 overflow-hidden rounded-full bg-brand-cream-warm shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 sm:size-16 lg:size-20">
                <Image src={cat.imageUrl} alt="" fill sizes="(min-width: 1024px) 80px, (min-width: 640px) 64px, 56px" className="object-cover" />
              </span>
              <span className="mt-1.5 whitespace-nowrap text-[13px] font-semibold text-gray-900 group-hover:text-brand-green sm:text-sm">
                {cat.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
