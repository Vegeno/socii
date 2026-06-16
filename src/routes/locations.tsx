import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { listAllLocations } from "@/lib/listings.functions";

const q = queryOptions({ queryKey: ["all-locs-page"], queryFn: () => listAllLocations() });

export const Route = createFileRoute("/locations")({
  head: () => ({
    meta: [
      { title: "Nigerian cities on Socii" },
      { name: "description", content: "Browse Socii city by city — Lagos, Abuja, Port Harcourt and more." },
      { property: "og:url", content: "/locations" },
    ],
    links: [{ rel: "canonical", href: "/locations" }],
  }),
  loader: ({ context }) => { context.queryClient.ensureQueryData(q); },
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(q);
  return (
    <SiteLayout>
      <section className="container-socii pt-16 pb-10 md:pt-24">
        <h1 className="font-display text-4xl md:text-5xl">Cities we cover</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">From Lagos to Calabar.</p>
      </section>
      <section className="container-socii pb-24 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {data.map((l: any) => (
          <Link key={l.id} to="/location/$slug" params={{ slug: l.slug }} className="group relative aspect-[5/3] overflow-hidden rounded-2xl border border-border">
            <img loading="lazy" src={l.image_url || "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200"} alt={l.name} className="absolute inset-0 h-full w-full object-cover transition group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-xs uppercase tracking-widest text-white/70">{l.region}</p>
              <p className="font-display text-xl">{l.name}</p>
            </div>
          </Link>
        ))}
      </section>
    </SiteLayout>
  );
}
