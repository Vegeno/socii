import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  return createClient<Database>(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

const productCols =
  "id, slug, name, short_description, price, currency, brand, images, rating, review_count, is_featured, category_id, created_at";
const serviceCols =
  "id, slug, name, short_description, images, rating, review_count, is_featured, price_from, currency, category_id, location_id, address, phone, whatsapp, created_at";

export const getHomepage = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const [featuredProducts, featuredServices, newProducts, newServices, categories, locations, promos] =
    await Promise.all([
      sb.from("products").select(productCols).eq("is_published", true).eq("is_featured", true).order("created_at", { ascending: false }).limit(6),
      sb.from("services").select(serviceCols).eq("is_published", true).eq("is_featured", true).order("created_at", { ascending: false }).limit(6),
      sb.from("products").select(productCols).eq("is_published", true).order("created_at", { ascending: false }).limit(6),
      sb.from("services").select(serviceCols).eq("is_published", true).order("created_at", { ascending: false }).limit(6),
      sb.from("categories").select("id, slug, name, description, type, image_url").eq("is_published", true).order("sort_order"),
      sb.from("locations").select("id, slug, name, region, image_url").eq("is_published", true).order("sort_order"),
      sb.from("promotions").select("id, title, description, discount_label, listing_type, product_id, service_id, ends_at").eq("is_active", true).order("starts_at", { ascending: false }).limit(4),
    ]);
  return {
    featuredProducts: featuredProducts.data ?? [],
    featuredServices: featuredServices.data ?? [],
    newProducts: newProducts.data ?? [],
    newServices: newServices.data ?? [],
    categories: categories.data ?? [],
    locations: locations.data ?? [],
    promotions: promos.data ?? [],
  };
});

export const listProducts = createServerFn({ method: "GET" })
  .inputValidator((d: { categorySlug?: string; limit?: number } | undefined) =>
    z.object({ categorySlug: z.string().optional(), limit: z.number().int().min(1).max(60).optional() }).parse(d ?? {}),
  )
  .handler(async ({ data }) => {
    const sb = publicClient();
    let q = sb.from("products").select(`${productCols}, categories(slug, name)`).eq("is_published", true).order("created_at", { ascending: false }).limit(data.limit ?? 48);
    if (data.categorySlug) {
      const { data: cat } = await sb.from("categories").select("id").eq("slug", data.categorySlug).maybeSingle();
      if (cat) q = q.eq("category_id", cat.id);
    }
    const { data: rows } = await q;
    return rows ?? [];
  });

export const listServices = createServerFn({ method: "GET" })
  .inputValidator((d: { categorySlug?: string; locationSlug?: string; limit?: number } | undefined) =>
    z.object({ categorySlug: z.string().optional(), locationSlug: z.string().optional(), limit: z.number().int().min(1).max(60).optional() }).parse(d ?? {}),
  )
  .handler(async ({ data }) => {
    const sb = publicClient();
    let q = sb.from("services").select(`${serviceCols}, categories(slug, name), locations(slug, name)`).eq("is_published", true).order("created_at", { ascending: false }).limit(data.limit ?? 48);
    if (data.categorySlug) {
      const { data: cat } = await sb.from("categories").select("id").eq("slug", data.categorySlug).maybeSingle();
      if (cat) q = q.eq("category_id", cat.id);
    }
    if (data.locationSlug) {
      const { data: loc } = await sb.from("locations").select("id").eq("slug", data.locationSlug).maybeSingle();
      if (loc) q = q.eq("location_id", loc.id);
    }
    const { data: rows } = await q;
    return rows ?? [];
  });

export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: product } = await sb
      .from("products")
      .select(`*, categories(slug, name)`)
      .eq("slug", data.slug)
      .eq("is_published", true)
      .maybeSingle();
    if (!product) return null;
    const [{ data: links }, { data: similar }, { data: promos }] = await Promise.all([
      sb.from("affiliate_links").select("id, network, url, label").eq("product_id", product.id).eq("is_active", true).order("sort_order"),
      sb.from("products").select(productCols).eq("category_id", product.category_id ?? "").eq("is_published", true).neq("id", product.id).limit(4),
      sb.from("promotions").select("id, title, description, discount_label, ends_at").eq("product_id", product.id).eq("is_active", true),
    ]);
    return { product, links: links ?? [], similar: similar ?? [], promotions: promos ?? [] };
  });

export const getServiceBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: service } = await sb
      .from("services")
      .select(`*, categories(slug, name), locations(slug, name)`)
      .eq("slug", data.slug)
      .eq("is_published", true)
      .maybeSingle();
    if (!service) return null;
    const [{ data: links }, { data: similar }, { data: promos }] = await Promise.all([
      sb.from("affiliate_links").select("id, network, url, label").eq("service_id", service.id).eq("is_active", true).order("sort_order"),
      sb.from("services").select(serviceCols).eq("category_id", service.category_id ?? "").eq("is_published", true).neq("id", service.id).limit(4),
      sb.from("promotions").select("id, title, description, discount_label, ends_at").eq("service_id", service.id).eq("is_active", true),
    ]);
    return { service, links: links ?? [], similar: similar ?? [], promotions: promos ?? [] };
  });

export const getCategoryBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: category } = await sb.from("categories").select("*").eq("slug", data.slug).eq("is_published", true).maybeSingle();
    if (!category) return null;
    const [{ data: products }, { data: services }, { data: children }] = await Promise.all([
      sb.from("products").select(productCols).eq("category_id", category.id).eq("is_published", true).order("created_at", { ascending: false }),
      sb.from("services").select(serviceCols).eq("category_id", category.id).eq("is_published", true).order("created_at", { ascending: false }),
      sb.from("categories").select("id, slug, name, image_url").eq("parent_id", category.id).eq("is_published", true).order("sort_order"),
    ]);
    return { category, products: products ?? [], services: services ?? [], children: children ?? [] };
  });

export const getLocationBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().min(1) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: location } = await sb.from("locations").select("*").eq("slug", data.slug).eq("is_published", true).maybeSingle();
    if (!location) return null;
    const { data: services } = await sb.from("services").select(`${serviceCols}, categories(slug, name)`).eq("location_id", location.id).eq("is_published", true).order("created_at", { ascending: false });
    return { location, services: services ?? [] };
  });

export const listAllCategories = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const { data } = await sb.from("categories").select("id, parent_id, slug, name, description, type, image_url, sort_order").eq("is_published", true).order("sort_order");
  return data ?? [];
});

export const listAllLocations = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const { data } = await sb.from("locations").select("id, slug, name, region, image_url").eq("is_published", true).order("sort_order");
  return data ?? [];
});

export const searchListings = createServerFn({ method: "GET" })
  .inputValidator((d: { q: string; type?: "all" | "product" | "service" }) =>
    z.object({ q: z.string().trim().max(120), type: z.enum(["all", "product", "service"]).optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    const sb = publicClient();
    const term = data.q.trim();
    if (!term) return { products: [], services: [] };
    const pattern = `%${term.replace(/[%_]/g, "")}%`;
    const wantProducts = data.type !== "service";
    const wantServices = data.type !== "product";
    const [prod, svc] = await Promise.all([
      wantProducts
        ? sb.from("products").select(productCols).eq("is_published", true).or(`name.ilike.${pattern},description.ilike.${pattern},brand.ilike.${pattern}`).limit(24)
        : Promise.resolve({ data: [] as any[] }),
      wantServices
        ? sb.from("services").select(serviceCols).eq("is_published", true).or(`name.ilike.${pattern},description.ilike.${pattern},address.ilike.${pattern}`).limit(24)
        : Promise.resolve({ data: [] as any[] }),
    ]);
    return { products: (prod as any).data ?? [], services: (svc as any).data ?? [] };
  });
