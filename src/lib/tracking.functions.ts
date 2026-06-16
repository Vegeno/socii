import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { createHash } from "crypto";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  return createClient<Database>(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

function hashIp() {
  const ip =
    getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ||
    getRequestHeader("cf-connecting-ip") ||
    "unknown";
  return createHash("sha256").update(`socii:${ip}`).digest("hex").slice(0, 32);
}

const trackInput = z.object({
  listingType: z.enum(["product", "service"]),
  productId: z.string().uuid().optional().nullable(),
  serviceId: z.string().uuid().optional().nullable(),
  affiliateLinkId: z.string().uuid().optional().nullable(),
  sessionId: z.string().max(128).optional().nullable(),
  device: z.string().max(40).optional().nullable(),
  os: z.string().max(40).optional().nullable(),
  browser: z.string().max(40).optional().nullable(),
  userAgent: z.string().max(512).optional().nullable(),
});

export const trackView = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => trackInput.parse(d))
  .handler(async ({ data }) => {
    const sb = publicClient();
    await sb.from("view_logs").insert({
      listing_type: data.listingType,
      product_id: data.productId ?? null,
      service_id: data.serviceId ?? null,
      session_id: data.sessionId ?? null,
      referrer: getRequestHeader("referer") ?? null,
      user_agent: data.userAgent ?? null,
      device: data.device ?? null,
      os: data.os ?? null,
      browser: data.browser ?? null,
      ip_hash: hashIp(),
    });
    return { ok: true };
  });

export const trackClick = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => trackInput.extend({ affiliateLinkId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: link } = await sb
      .from("affiliate_links")
      .select("url, is_active")
      .eq("id", data.affiliateLinkId)
      .maybeSingle();
    if (!link?.is_active) return { ok: false, url: null };
    await sb.from("click_logs").insert({
      listing_type: data.listingType,
      product_id: data.productId ?? null,
      service_id: data.serviceId ?? null,
      affiliate_link_id: data.affiliateLinkId,
      session_id: data.sessionId ?? null,
      referrer: getRequestHeader("referer") ?? null,
      user_agent: data.userAgent ?? null,
      device: data.device ?? null,
      os: data.os ?? null,
      browser: data.browser ?? null,
      ip_hash: hashIp(),
    });
    return { ok: true, url: link.url };
  });

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ email: z.string().trim().email().max(254) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { error } = await sb.from("newsletter_subscribers").insert({ email: data.email.toLowerCase() });
    if (error && !error.message.includes("duplicate")) {
      return { ok: false, error: "Could not subscribe right now." };
    }
    return { ok: true };
  });

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        name: z.string().trim().min(1).max(100),
        email: z.string().trim().email().max(254),
        phone: z.string().trim().max(32).optional().nullable(),
        subject: z.string().trim().max(200).optional().nullable(),
        message: z.string().trim().min(1).max(2000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { error } = await sb.from("contact_messages").insert({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone || null,
      subject: data.subject || null,
      message: data.message,
    });
    if (error) return { ok: false, error: "Could not send message." };
    return { ok: true };
  });
