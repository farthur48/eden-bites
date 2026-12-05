import Image from "next/image";
import Link from "next/link";

import { isAllowedImageUrl } from "@/lib/images";
import { cn } from "@/lib/utils";

export const DEFAULT_LOGO_SRC = "/brand/logo.png";

export function BrandLogo({
  variant = "dark",
  compact = false,
  href = "/",
  logoUrl,
  storeName = "Eden Bites",
  className,
  priority = false,
  imageClassName,
}: {
  variant?: "dark" | "light";
  compact?: boolean;
  href?: string;
  logoUrl?: string | null;
  storeName?: string;
  className?: string;
  priority?: boolean;
  imageClassName?: string;
}) {
  const isLight = variant === "light";
  const logoSrc = isAllowedImageUrl(logoUrl) ? logoUrl : DEFAULT_LOGO_SRC;
  const name = storeName?.trim() || "Eden Bites";

  return (
    <Link
      href={href}
      className={cn("inline-flex shrink-0 items-center leading-none", className)}
      aria-label={`${name} home`}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center",
          // The logo has black lettering, so give it a white badge on dark backgrounds.
          isLight && "rounded-full bg-white p-1 shadow-sm",
        )}
      >
        <Image
          src={logoSrc}
          alt={name}
          width={549}
          height={549}
          priority={priority}
          className={cn(
            "w-auto object-contain",
            compact ? "h-10" : "h-16",
            imageClassName,
          )}
        />
      </span>
    </Link>
  );
}
