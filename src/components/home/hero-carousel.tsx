"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, UtensilsCrossed } from "lucide-react";

import { formatGhsCompact } from "@/lib/format";
import type { MenuProduct } from "@/lib/menu/types";
import type { HeroMode } from "@/lib/site-content";
import { cn } from "@/lib/utils";

const SLIDE_MS = 3500;

/**
 * Homepage banner. The meals and the mode come from Admin > Website:
 * - "meals": each slide shows that meal's name, short description, price and a
 *   button to its page;
 * - "headline": the fixed headline stays, the meal photos rotate.
 */
export function HeroCarousel({
  products,
  mode,
  title,
  subtitle,
  buttonLabel,
}: {
  products: MenuProduct[];
  mode: HeroMode;
  title: string;
  subtitle: string;
  buttonLabel: string;
}) {
  const slides = products;
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  // Auto-advance; restarts after a manual change. Off for reduced motion.
  useEffect(() => {
    if (count <= 1 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [count, index, paused]);

  const current = slides[Math.min(index, Math.max(0, count - 1))] ?? null;
  const showMeal = mode === "meals" && current !== null;
  const href = showMeal ? `/menu/${current.slug || current.id}` : "/menu";

  function go(step: number) {
    if (count > 1) setIndex((i) => (i + step + count) % count);
  }

  return (
    <>
      <div
        className="relative isolate h-[240px] overflow-hidden rounded-3xl bg-brand-green-ink md:h-[320px] lg:h-[400px]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          touchX.current = null;
          const end = e.changedTouches[0]?.clientX;
          if (start === null || end === undefined || Math.abs(end - start) < 40) return;
          go(end < start ? 1 : -1);
        }}
        aria-roledescription={count > 1 ? "carousel" : undefined}
      >
        {/* Photos cross-fade. Full width on phones; on wider screens they fill the
            right side and blend into the green, so modest photos stay sharp. */}
        <div className="absolute inset-y-0 right-0 -z-10 w-full md:w-[62%]">
          {count > 0 ? (
            slides.map((product, i) => (
              <Image
                key={product.id}
                src={product.imageUrl}
                alt={i === index ? product.imageAlt : ""}
                fill
                // First slide is the page's largest image (LCP): fetch it first.
                preload={i === 0}
                fetchPriority={i === 0 ? "high" : undefined}
                loading={i === 0 ? undefined : "lazy"}
                sizes="(min-width: 1280px) 760px, (min-width: 768px) 62vw, 100vw"
                className={cn(
                  "object-cover object-[70%_center] transition-[opacity,transform] duration-1000 ease-out md:object-center",
                  i === index ? "scale-100 opacity-100" : "scale-105 opacity-0",
                )}
              />
            ))
          ) : (
            <div className="flex h-full items-center justify-end pr-10 text-white/20">
              <UtensilsCrossed className="size-24" aria-hidden="true" />
            </div>
          )}
        </div>
        {/* Dark wash on the left so white text stays readable on any photo. */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-brand-green-ink/95 via-brand-green-ink/70 to-transparent md:from-brand-green-ink md:from-[38%] md:via-brand-green-ink/60 md:via-[55%]"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/30 to-transparent" aria-hidden="true" />

        <div
          className="flex h-full w-[68%] flex-col justify-center px-5 sm:px-7 md:w-[55%] md:px-12 lg:px-16"
          aria-live={count > 1 ? "polite" : undefined}
        >
          {showMeal ? (
            <>
              <h1 className="sr-only">{title.replace(/\n/g, " ")}</h1>
              <h2 className="line-clamp-2 text-[clamp(1.5rem,7.6vw,2rem)] font-extrabold leading-tight tracking-tight text-white drop-shadow-sm md:text-5xl lg:text-6xl">
                {current.name}
              </h2>
              {current.tagline ? (
                <p className="mt-1.5 line-clamp-2 text-xs text-white/85 md:mt-3 md:max-w-sm md:text-base">{current.tagline}</p>
              ) : null}
              <p className="mt-2 text-lg font-extrabold text-brand-gold md:mt-3 md:text-2xl">
                {formatGhsCompact(current.pricePesewas)}
              </p>
            </>
          ) : (
            <>
              <h1 className="whitespace-pre-line text-[clamp(1.5rem,7.6vw,2rem)] font-extrabold leading-tight tracking-tight text-white drop-shadow-sm md:text-5xl lg:text-6xl">
                {title}
              </h1>
              <p className="mt-1.5 text-xs text-white/85 md:mt-3 md:max-w-sm md:text-base">{subtitle}</p>
            </>
          )}
          <div className="mt-3 md:mt-6">
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-lime px-4 py-2.5 text-sm font-semibold text-black shadow-sm transition-colors hover:bg-brand-lime-deep min-[360px]:px-5 md:px-7 md:py-3.5 md:text-base"
            >
              {buttonLabel} <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
      {count > 1 ? (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {slides.map((product, i) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show ${product.name}`}
              aria-current={i === index ? "true" : undefined}
              className="flex h-6 items-center"
            >
              <span className={cn("block h-1.5 rounded-full transition-all", i === index ? "w-4 bg-brand-green" : "w-1.5 bg-gray-300")} />
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
