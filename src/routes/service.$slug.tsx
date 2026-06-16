import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Star, MapPin, Phone, Globe, MessageCircle } from "lucide-react";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ServiceCard } from "@/components/socii/ListingCard";
import { AffiliateButtons } from "@/components/socii/AffiliateButtons";
import { getServiceBySlug } from "@/lib/listings.functions";
import { trackView } from "@/lib/tracking.functions";
import { getSessionId, detectUA } from "@/lib/session";
import { whatsappLink, formatNaira } from "@/lib/format";

const serviceQuery = (slug: string) =>
  queryOptions({ queryKey: ["service", slug], queryFn: () => getServiceBySlug({ data: { slug } }) });

export const Route = createFileRoute("/service/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(serviceQuery(params.slug));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }: { loaderData?: any }) => {
    const s = loaderData?.service;
    if (!s) return { meta: [{ title: "Not found" }] };
    const img = Array.isArray(s.images) && s.images.length ? s.images[0] : null;
    return {
      meta: [
        { title: `${s.name} — Socii` },
        { name: "description", content: s.short_description || s.description?.slice(0, 160) || `${s.name} on Socii.` },
        { property: "og:title", content: s.name },
        { property: "og:description", content: s.short_description || "" },
        { property: "og:url", content: `/service/${s.slug}` },
        ...(img ? [{ property: "og:image", content: img }] : []),
      ],
      links: [{ rel: "canonical", href: `/service/${s.slug}` }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "LocalBusiness",
          name: s.name, description: s.description, image: img,
          telephone: s.phone, address: s.address,
          aggregateRating: s.rating > 0 ? { "@type": "AggregateRating", ratingValue: s.rating, reviewCount: s.review_count } : undefined,
        }),
      }],
    };
  },
  component: ServicePage,
  notFoundComponent: () => <SiteLayout><div className="container-socii py-24"><h1 className="font-display text-3xl">Service not found</h1></div></SiteLayout>,
  errorComponent: ({ error }) => <SiteLayout><div className="container-socii py-24"><p>{error.message}</p></div></SiteLayout>,
});

function ServicePage() {
  const params = Route.useParams();
  const { data } = useSuspenseQuery(serviceQuery(params.slug));
  const service: any = data!.service;
  const links = data!.links;
  const similar = data!.similar;
  const promotions = data!.promotions;
  const view = useServerFn(trackView);
  useEffect(() => {
    const ua = detectUA();
    view({ data: { listingType: "service", serviceId: service.id, sessionId: getSessionId(), device: ua.device, os: ua.os, browser: ua.browser, userAgent: ua.ua } }).catch(() => {});
  }, [service.id]);

  const images: string[] = Array.isArray(service.images) ? service.images : [];
  const hours: Record<string, string> = service.hours && typeof service.hours === "object" ? service.hours : {};

  return (
    <SiteLayout>
      <section className="relative">
        <div className="absolute inset-0 -z-10 h-80">
          <img src={images[0] || "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1920"} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-background/40 to-background" />
        </div>
        <div className="container-socii pt-24 pb-16">
          <Link to="/services" className="text-sm text-white/90 hover:text-white">← Back to services</Link>
          <h1 className="mt-6 font-display text-4xl md:text-6xl text-white max-w-3xl">{service.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-white/90 text-sm">
            {service.locations?.name && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" /> {service.locations.name}</span>}
            {Number(service.rating) > 0 && <span className="inline-flex items-center gap-1.5"><Star className="size-4 fill-gold text-gold" /> {Number(service.rating).toFixed(1)} ({service.review_count})</span>}
            {service.price_from != null && <span>From {formatNaira(service.price_from, service.currency)}</span>}
          </div>
        </div>
      </section>

      <section className="container-socii pb-24">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-10">
            {images.length > 1 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {images.slice(0, 6).map((img, i) => <div key={i} className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted"><img src={img} className="h-full w-full object-cover" alt="" /></div>)}
              </div>
            )}
            {promotions.length > 0 && (
              <div className="rounded-2xl border border-gold/40 bg-gold/10 p-5">
                <p className="text-xs font-medium uppercase tracking-widest">Active promotion</p>
                <p className="mt-1 font-display text-xl">{promotions[0].title}</p>
                {promotions[0].description && <p className="text-sm text-muted-foreground mt-1">{promotions[0].description}</p>}
              </div>
            )}
            {service.description && (
              <div>
                <h2 className="font-display text-2xl mb-3">About</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{service.description}</p>
              </div>
            )}
            {Object.keys(hours).length > 0 && (
              <div>
                <h2 className="font-display text-2xl mb-3">Opening hours</h2>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {Object.entries(hours).map(([k, v]) => <li key={k}><span className="capitalize text-foreground">{k.replace("_", "–")}</span>: {v}</li>)}
                </ul>
              </div>
            )}
          </div>
          <aside className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-lg mb-4">Contact &amp; book</h3>
              <div className="space-y-3 text-sm">
                {service.address && <p className="flex items-start gap-2 text-muted-foreground"><MapPin className="size-4 mt-0.5 shrink-0" /> {service.address}</p>}
                {service.phone && <a href={`tel:${service.phone}`} className="flex items-center gap-2 hover:text-primary"><Phone className="size-4" /> {service.phone}</a>}
                {service.whatsapp && <a href={whatsappLink(`Hi, I found ${service.name} on Socii`)} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-primary"><MessageCircle className="size-4" /> WhatsApp</a>}
                {service.website && <a href={service.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-primary"><Globe className="size-4" /> Website</a>}
              </div>
              {links.length > 0 && (
                <div className="mt-6">
                  <AffiliateButtons links={links} listingType="service" serviceId={service.id} />
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="container-socii pb-24">
          <h2 className="font-display text-2xl md:text-3xl mb-8">Similar finds</h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((s: any) => <ServiceCard key={s.id} s={s} />)}
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
