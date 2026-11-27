import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { ContactMessageInput, TrackedShipment } from "@/lib/logistics-types";

const trackingInputSchema = z.object({
  trackingNumber: z.string().trim().min(1).max(48),
});

const contactInputSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(5000),
});

function createPublicClient(url: string, key: string) {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const lookupShipment = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => trackingInputSchema.parse(input))
  .handler(async ({ data }): Promise<{ shipment: TrackedShipment | null }> => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Shipment tracking is temporarily unavailable.");

    const client = createPublicClient(url, key);
    const { data: shipment, error } = await client.rpc("track_shipment", {
      _tracking_number: data.trackingNumber.trim().toUpperCase(),
    });
    if (error) throw new Error("Shipment tracking is temporarily unavailable.");
    return { shipment: (shipment as TrackedShipment | null) ?? null };
  });

export const submitContactMessage = createServerFn({ method: "POST" })
  .inputValidator((input: ContactMessageInput) => contactInputSchema.parse(input))
  .handler(async ({ data }): Promise<{ success: true }> => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Your message could not be sent right now.");

    const client = createPublicClient(url, key);
    const { error } = await client.rpc("submit_contact_message", {
      _full_name: data.fullName,
      _email: data.email,
      _subject: data.subject,
      _message: data.message,
    });
    if (error) throw new Error("Your message could not be sent right now.");
    return { success: true };
  });