import { createFileRoute, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ServiceCard } from "@/components/socii/ListingCard";
import { getLocationBySlug } from "@/lib/listings.functions";

const q = (slug: string) => queryOptions({ queryKey: ["location", slug], queryFn: () => getLocationBySlug({ data: { slug } }) });

export const Route = createFileRoute("/location/$slug")({
  loader: async ({ context, params }) => {
    const d = await context.queryClient.ensureQueryData(q(params.slug));
    if (!d) throw notFound();
    return d;
  },
  head: ({ loaderData }: { loaderData?: any }) => {
    const l = loaderData?.location;
    if (!l) return { meta: [{ title: "Not found" }] };
    return {
      meta: [
        { title: `Things to do and try in ${l.name} | Socii` },
        { name: "description", content: `Curated services and products in ${l.name}, Nigeria — by Socii.` },
        { property: "og:url", content: `/location/${l.slug}` },
      ],
      links: [{ rel: "canonical", href: `/location/${l.slug}` }],
    };
  },
  component: Page,
  notFoundComponent: () => <SiteLayout><div className="container-socii py-24"><h1>City not found</h1></div></SiteLayout>,
  errorComponent: ({ error }) => <SiteLayout><div className="container-socii py-24"><p>{error.message}</p></div></SiteLayout>,
});

function Page() {
  const params = Route.useParams();
  const { data } = useSuspenseQuery(q(params.slug));
  const { location, services } = data!;
  return (
    <SiteLayout>
      <section className="relative">
        <div className="absolute inset-0 -z-10 h-72">
          <img src={location.image_url || "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1920"} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-background/50 to-background" />
        </div>
        <div className="container-socii pt-24 pb-16">
          <p className="text-xs uppercase tracking-widest text-white/80">{location.region}</p>
          <h1 className="mt-2 font-display text-5xl md:text-7xl text-white">{location.name}</h1>
          <p className="mt-3 text-white/85 max-w-2xl">Hand-picked services to enjoy, recommended by Socii.</p>
        </div>
      </section>
      <section className="container-socii py-16">
        {services.length === 0 ? (
          <p className="text-muted-foreground">No listings in {location.name} yet.</p>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((s: any) => <ServiceCard key={s.id} s={s} />)}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
