import type { User } from "@supabase/supabase-js";

/**
 * Customer details kept on the Supabase login itself (auth user_metadata),
 * so no database migration is needed. Only the signed-in customer can change
 * their own copy.
 */
export type CustomerProfile = {
  fullName: string;
  phone: string;
  address: string;
  area: string;
  directions: string;
};

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function readCustomerProfile(user: User | null): CustomerProfile {
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  return {
    fullName: text(meta.full_name, 120) || text(meta.name, 120),
    phone: text(meta.phone, 30),
    address: text(meta.delivery_address, 200),
    area: text(meta.delivery_area, 120),
    directions: text(meta.delivery_directions, 200),
  };
}

/** "Festus Arthur" -> "FA"; used for the avatar. */
export function getInitials(name: string, fallback: string) {
  const parts = (name || fallback).trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}
