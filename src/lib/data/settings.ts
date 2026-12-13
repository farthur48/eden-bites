import "server-only";

import { cache } from "react";

import { hasPublicEnv } from "@/lib/env";
import {
  contactDetails,
  type ContactDetails,
} from "@/lib/site-config";
import { parseSiteContent, type SiteContent } from "@/lib/site-content";
import { createClient } from "@/lib/supabase/server";
import type { StoreSettings } from "@/types/database";

// Header, footer and page bodies all read settings in one request; cache()
// makes that a single database query per request.
export const getBusinessSettings = cache(async (): Promise<StoreSettings | null> => {
  if (!hasPublicEnv()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", "main")
      .maybeSingle();

    if (error) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
});

export function contactDetailsFromSettings(
  settings: StoreSettings | null,
): ContactDetails {
  const phone = clean(settings?.contact_phone) ?? contactDetails.phone;
  const sms = clean(settings?.whatsapp_number) ?? contactDetails.sms ?? phone;
  const email = clean(settings?.contact_email) ?? contactDetails.email;
  const address = clean(settings?.contact_address) ?? contactDetails.address;
  const instagram =
    clean(settings?.instagram_url) ?? contactDetails.instagram;
  const snapchat = clean(settings?.snapchat_url) ?? contactDetails.snapchat;

  return {
    phone,
    sms,
    email,
    address,
    instagram,
    snapchat,
    hasAny: Boolean(phone || sms || email || address || instagram || snapchat),
  };
}

export async function getPublicBusinessProfile(): Promise<{
  settings: StoreSettings | null;
  content: SiteContent;
  contact: ContactDetails;
  pickupInstructions: string | null;
  whatsappNumber: string | null;
  smsNumber: string | null;
}> {
  const settings = await getBusinessSettings();
  const contact = contactDetailsFromSettings(settings);

  return {
    settings,
    content: parseSiteContent(settings?.site_content),
    contact,
    pickupInstructions: clean(settings?.pickup_instructions),
    whatsappNumber: contact.sms,
    smsNumber: contact.sms,
  };
}

export function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
