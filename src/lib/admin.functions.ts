import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error || !data) throw new Error("Forbidden");
}

export const adminGetOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const sb = context.supabase;
    const [products, services, categories, locations, clicks, views, contacts, subs] = await Promise.all([
      sb.from("products").select("id", { count: "exact", head: true }),
      sb.from("services").select("id", { count: "exact", head: true }),
      sb.from("categories").select("id", { count: "exact", head: true }),
      sb.from("locations").select("id", { count: "exact", head: true }),
      sb.from("click_logs").select("id", { count: "exact", head: true }),
      sb.from("view_logs").select("id", { count: "exact", head: true }),
      sb.from("contact_messages").select("id", { count: "exact", head: true }),
      sb.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
    ]);
    const { data: recentClicks } = await sb
      .from("click_logs")
      .select("id, listing_type, product_id, service_id, device, os, browser, created_at")
      .order("created_at", { ascending: false })
      .limit(10);
    return {
      counts: {
        products: products.count ?? 0,
        services: services.count ?? 0,
        categories: categories.count ?? 0,
        locations: locations.count ?? 0,
        clicks: clicks.count ?? 0,
        views: views.count ?? 0,
        contacts: contacts.count ?? 0,
        subscribers: subs.count ?? 0,
      },
      recentClicks: recentClicks ?? [],
    };
  });

// PRODUCTS
export const adminListProducts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("products")
      .select("id, slug, name, price, currency, is_published, is_featured, rating, review_count, created_at, categories(name, slug)")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

const productInput = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/, "lowercase, numbers and hyphens only"),
  name: z.string().trim().min(1).max(200),
  short_description: z.string().trim().max(300).nullish(),
  description: z.string().trim().max(8000).nullish(),
  price: z.number().nonnegative().nullish(),
  currency: z.string().max(8).default("NGN"),
  brand: z.string().trim().max(80).nullish(),
  category_id: z.string().uuid().nullish(),
  images: z.array(z.string().url()).default([]),
  features: z.array(z.string().max(160)).default([]),
  is_published: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const adminSaveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => productInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const payload: any = { ...data };
    if (data.id) {
      const { error } = await context.supabase.from("products").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true, id: data.id };
    }
    delete payload.id;
    const { data: row, error } = await context.supabase.from("products").insert(payload).select("id").maybeSingle();
    if (error) throw new Error(error.message);
    return { ok: true, id: row?.id };
  });

export const adminDeleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminGetProduct = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const [{ data: product }, { data: links }] = await Promise.all([
      context.supabase.from("products").select("*").eq("id", data.id).maybeSingle(),
      context.supabase.from("affiliate_links").select("*").eq("product_id", data.id).order("sort_order"),
    ]);
    return { product, links: links ?? [] };
  });

// SERVICES
export const adminListServices = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("services")
      .select("id, slug, name, is_published, is_featured, rating, review_count, created_at, categories(name, slug), locations(name, slug)")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

const serviceInput = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1).max(200),
  short_description: z.string().trim().max(300).nullish(),
  description: z.string().trim().max(8000).nullish(),
  category_id: z.string().uuid().nullish(),
  location_id: z.string().uuid().nullish(),
  address: z.string().trim().max(300).nullish(),
  phone: z.string().trim().max(32).nullish(),
  whatsapp: z.string().trim().max(32).nullish(),
  email: z.string().trim().max(254).nullish(),
  website: z.string().trim().max(300).nullish(),
  images: z.array(z.string().url()).default([]),
  price_from: z.number().nonnegative().nullish(),
  is_published: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const adminSaveService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => serviceInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const payload: any = { ...data };
    if (data.id) {
      const { error } = await context.supabase.from("services").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true, id: data.id };
    }
    delete payload.id;
    const { data: row, error } = await context.supabase.from("services").insert(payload).select("id").maybeSingle();
    if (error) throw new Error(error.message);
    return { ok: true, id: row?.id };
  });

export const adminDeleteService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("services").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminGetService = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const [{ data: service }, { data: links }] = await Promise.all([
      context.supabase.from("services").select("*").eq("id", data.id).maybeSingle(),
      context.supabase.from("affiliate_links").select("*").eq("service_id", data.id).order("sort_order"),
    ]);
    return { service, links: links ?? [] };
  });

// CATEGORIES
export const adminListCategories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase.from("categories").select("*").order("sort_order");
    return data ?? [];
  });

const categoryInput = z.object({
  id: z.string().uuid().optional(),
  parent_id: z.string().uuid().nullish(),
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(1000).nullish(),
  type: z.enum(["service", "commodity", "both"]).default("both"),
  image_url: z.string().url().nullish(),
  sort_order: z.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const adminSaveCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => categoryInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const payload: any = { ...data };
    if (data.id) {
      const { error } = await context.supabase.from("categories").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    delete payload.id;
    const { error } = await context.supabase.from("categories").insert(payload);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("categories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// LOCATIONS
export const adminListLocations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase.from("locations").select("*").order("sort_order");
    return data ?? [];
  });

const locationInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/),
  region: z.string().trim().max(120).nullish(),
  image_url: z.string().url().nullish(),
  sort_order: z.number().int().default(0),
  is_published: z.boolean().default(true),
});

export const adminSaveLocation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => locationInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const payload: any = { ...data };
    if (data.id) {
      const { error } = await context.supabase.from("locations").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    delete payload.id;
    const { error } = await context.supabase.from("locations").insert(payload);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteLocation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("locations").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// AFFILIATE LINKS
const linkInput = z.object({
  id: z.string().uuid().optional(),
  listing_type: z.enum(["product", "service"]),
  product_id: z.string().uuid().nullish(),
  service_id: z.string().uuid().nullish(),
  network: z.enum(["amazon", "jumia", "konga", "aliexpress", "local"]),
  url: z.string().url().max(2000),
  label: z.string().trim().max(80).nullish(),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const adminSaveLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => linkInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const payload: any = { ...data };
    if (data.id) {
      const { error } = await context.supabase.from("affiliate_links").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    delete payload.id;
    const { error } = await context.supabase.from("affiliate_links").insert(payload);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("affiliate_links").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// PROMOTIONS
export const adminListPromotions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("promotions")
      .select("*, products(name, slug), services(name, slug)")
      .order("starts_at", { ascending: false });
    return data ?? [];
  });

const promoInput = z.object({
  id: z.string().uuid().optional(),
  listing_type: z.enum(["product", "service"]),
  product_id: z.string().uuid().nullish(),
  service_id: z.string().uuid().nullish(),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(600).nullish(),
  discount_label: z.string().trim().max(40).nullish(),
  starts_at: z.string(),
  ends_at: z.string().nullish(),
  is_active: z.boolean().default(true),
});

export const adminSavePromotion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => promoInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const payload: any = { ...data };
    if (data.id) {
      const { error } = await context.supabase.from("promotions").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    delete payload.id;
    const { error } = await context.supabase.from("promotions").insert(payload);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeletePromotion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("promotions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// AFFILIATE LINKS LIST (admin overview)
export const adminListAffiliateLinks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("affiliate_links")
      .select("*, products(name, slug), services(name, slug)")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

// CONTACT MESSAGES
export const adminListContactMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

export const adminDeleteContactMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("contact_messages").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// NEWSLETTER SUBSCRIBERS
export const adminListSubscribers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data } = await context.supabase
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false });
    return data ?? [];
  });

export const adminDeleteSubscriber = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("newsletter_subscribers").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

