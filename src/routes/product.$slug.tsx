import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Star } from "lucide-react";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ProductCard } from "@/components/socii/ListingCard";
import { AffiliateButtons } from "@/components/socii/AffiliateButtons";
import { getProductBySlug } from "@/lib/listings.functions";
import { trackView } from "@/lib/tracking.functions";
import { getSessionId, detectUA } from "@/lib/session";
import { formatNaira } from "@/lib/format";

const productQuery = (slug: string) =>
  queryOptions({ queryKey: ["product", slug], queryFn: () => getProductBySlug({ data: { slug } }) });

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }: { loaderData?: any }) => {
    const p = loaderData?.product;
    if (!p) return { meta: [{ title: "Not found" }] };
    const img = Array.isArray(p.images) && p.images.length ? p.images[0] : null;
    return {
      meta: [
        { title: `${p.name} — Socii` },
        { name: "description", content: p.short_description || p.description?.slice(0, 160) || `Discover ${p.name} on Socii.` },
        { property: "og:title", content: p.name },
        { property: "og:description", content: p.short_description || "" },
        { property: "og:url", content: `/product/${p.slug}` },
        { property: "og:type", content: "product" },
        ...(img ? [{ property: "og:image", content: img }] : []),
      ],
      links: [{ rel: "canonical", href: `/product/${p.slug}` }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "Product",
          name: p.name, description: p.description, brand: p.brand, image: img,
          aggregateRating: p.rating > 0 ? { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.review_count } : undefined,
          offers: p.price ? { "@type": "Offer", priceCurrency: p.currency || "NGN", price: p.price } : undefined,
        }),
      }],
    };
  },
  component: ProductPage,
  notFoundComponent: NotFound,
  errorComponent: ({ error }) => <SiteLayout><div className="container-socii py-24"><p className="text-muted-foreground">Couldn't load: {error.message}</p></div></SiteLayout>,
});

function NotFound() {
  return <SiteLayout><div className="container-socii py-24"><h1 className="font-display text-3xl">Product not found</h1></div></SiteLayout>;
}

function ProductPage() {
  const data = Route.useLoaderData();
  const { data: live } = useSuspenseQuery(productQuery(Route.useParams().slug));
  const product: any = (live ?? data)!.product;
  const links = (live ?? data)!.links;
  const similar = (live ?? data)!.similar;
  const promotions = (live ?? data)!.promotions;
  const view = useServerFn(trackView);
  useEffect(() => {
    const ua = detectUA();
    view({ data: { listingType: "product", productId: product.id, sessionId: getSessionId(), device: ua.device, os: ua.os, browser: ua.browser, userAgent: ua.ua } }).catch(() => {});
  }, [product.id]);

  const images: string[] = Array.isArray(product.images) ? product.images : [];
  const features: string[] = Array.isArray(product.features) ? product.features : [];

  return (
    <SiteLayout>
      <section className="container-socii pt-12 pb-20">
        <Link to="/products" className="text-sm text-muted-foreground hover:text-foreground">← Back to products</Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-3xl bg-muted">
              <img src={images[0] || "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200"} alt={product.name} className="h-full w-full object-cover" />
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.slice(1, 5).map((img, i) => <div key={i} className="aspect-square overflow-hidden rounded-xl bg-muted"><img src={img} className="h-full w-full object-cover" alt="" /></div>)}
              </div>
            )}
          </div>
          <div>
            {product.brand && <p className="text-xs uppercase tracking-widest text-muted-foreground">{product.brand}</p>}
            <h1 className="font-display text-3xl md:text-5xl text-foreground mt-2">{product.name}</h1>
            <div className="mt-4 flex items-center gap-4">
              {product.price != null && <p className="font-display text-2xl text-primary">{formatNaira(product.price, product.currency)}</p>}
              {Number(product.rating) > 0 && (
                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Star className="size-4 fill-gold text-gold" /> {Number(product.rating).toFixed(1)} ({product.review_count})
                </span>
              )}
            </div>
            {promotions.length > 0 && (
              <div className="mt-6 rounded-2xl border border-gold/40 bg-gold/10 p-4">
                <p className="text-xs font-medium uppercase tracking-widest text-gold-foreground">Active promotion</p>
                <p className="mt-1 font-display text-lg">{promotions[0].title}</p>
                {promotions[0].discount_label && <p className="text-sm text-muted-foreground mt-1">{promotions[0].discount_label}</p>}
              </div>
            )}
            {product.short_description && <p className="mt-6 text-muted-foreground leading-relaxed">{product.short_description}</p>}
            <div className="mt-8">
              <AffiliateButtons links={links} listingType="product" productId={product.id} />
            </div>
            {features.length > 0 && (
              <div className="mt-10">
                <h2 className="font-display text-xl mb-4">Features</h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {features.map((f, i) => <li key={i} className="flex items-center gap-2 text-sm"><span className="size-1.5 rounded-full bg-primary" />{f}</li>)}
                </ul>
              </div>
            )}
            {product.description && (
              <div className="mt-10 prose-sm">
                <h2 className="font-display text-xl mb-3">About this product</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{product.description}</p>
              </div>
            )}
          </div>
        </div>
      </section>
      {similar.length > 0 && (
        <section className="container-socii pb-24">
          <h2 className="font-display text-2xl md:text-3xl mb-8">You might also like</h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p: any) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
