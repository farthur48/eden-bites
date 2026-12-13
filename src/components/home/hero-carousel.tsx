"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, UtensilsCrossed } from "lucide-react";

import type { MenuProduct } from "@/lib/menu/types";
import { cn } from "@/lib/utils";

export function HeroCarousel({
  products,
  title,
  subtitle,
  buttonLabel,
}: {
  products: MenuProduct[];
  title: string;
  subtitle: string;
  buttonLabel: string;
}) {
  const slides = products.length > 0 ? products.slice(0, 3) : [null];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [slides.length]);

  const current = slides[index];
  const showDots = slides.length > 1;

  return (
    <>
      <div className="relative min-h-[210px] overflow-hidden rounded-3xl md:h-[300px] lg:h-[380px] bg-gradient-to-r from-[#F5F7EE] to-[#EBF5D6]">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[48%] rounded-l-[120px] bg-[#4C9A2A] md:w-[42%] md:rounded-l-[220px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-10 right-[-8%] h-[130%] w-[50%] rounded-full bg-[#4C9A2A] md:hidden" aria-hidden="true" />

        <div className="relative z-10 flex min-h-[210px] md:h-full">
          <div className="flex w-[57%] flex-col justify-center py-5 pl-4 pr-2 sm:pl-6 md:w-[55%] md:py-0 md:pl-12 lg:pl-16">
            <h1 className="mb-1 whitespace-pre-line text-[clamp(1.4rem,7.4vw,1.875rem)] font-extrabold leading-tight tracking-tight text-gray-900 md:text-5xl lg:text-6xl">
              {title}
            </h1>
            <p className="mt-1.5 max-w-[11.5rem] text-xs text-gray-700 md:mt-3 md:max-w-sm md:text-base">
              {subtitle}
            </p>
            <div className="mt-4 md:mt-7">
              <Link
                href="/menu"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#A3E635] px-4 py-2.5 text-sm font-semibold min-[360px]:px-5 text-black shadow-sm md:px-7 md:py-3.5 md:text-base transition-colors hover:bg-[#93d62b]"
              >
                {buttonLabel} <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative w-[43%] md:w-[45%]">
            <div className="absolute right-[-14%] top-1/2 aspect-square w-[108%] md:right-[5%] md:h-[86%] md:w-auto lg:right-[14%] -translate-y-1/2 overflow-hidden rounded-full shadow-lg">
              {current ? (
                <Image
                  src={current.imageUrl}
                  alt={current.imageAlt}
                  fill
                  // First slide is the page's largest image (LCP): fetch it first.
                  preload={index === 0}
                  fetchPriority={index === 0 ? "high" : undefined}
                  sizes="(min-width: 1024px) 340px, (min-width: 768px) 260px, 45vw"
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-brand-sand text-brand-green-deep">
                  <UtensilsCrossed className="size-10 opacity-40" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-1.5">
        {showDots ? (
          slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === index ? "w-4 bg-[#14532D]" : "w-1.5 bg-gray-300",
              )}
            />
          ))
        ) : (
          // One slide: a purely decorative dot, nothing to focus or click.
          <span className="h-1.5 w-4 rounded-full bg-[#14532D]" aria-hidden="true" />
        )}
      </div>
    </>
  );
}
