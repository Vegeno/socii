import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ServiceCard } from "@/components/socii/ListingCard";
import { Reveal } from "@/components/socii/Reveal";
import { listServices, listAllCategories, listAllLocations } from "@/lib/listings.functions";

const q = queryOptions({ queryKey: ["all-services"], queryFn: () => listServices({ data: { limit: 60 } }) });
const cq = queryOptions({ queryKey: ["all-categories"], queryFn: () => listAllCategories() });
const lq = queryOptions({ queryKey: ["all-locations"], queryFn: () => listAllLocations() });

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Hotels, restaurants, salons in Nigeria | Socii" },
      { name: "description", content: "Find premium hotels, restaurants and salons across Lagos, Abuja, Port Harcourt and more. Curated by Socii." },
      { property: "og:title", content: "Services — Socii" },
      { property: "og:url", content: "/services" },
    ],
    links: [{ rel: "canonical", href: "/services" }],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(q);
    context.queryClient.ensureQueryData(cq);
    context.queryClient.ensureQueryData(lq);
  },
  component: ServicesPage,
});

function ServicesPage() {
  const { data: services } = useSuspenseQuery(q);
  const { data: categories } = useSuspenseQuery(cq);
  const { data: locations } = useSuspenseQuery(lq);
  const serviceCats = categories.filter((c: any) => c.type === "service" || c.type === "both");
  return (
    <SiteLayout>
      <section className="container-socii pt-16 pb-10 md:pt-24">
        <Reveal variant="fade-up"><p className="chip mb-4">Pillar one</p></Reveal>
        <Reveal variant="fade-up" delay={60}>
          <h1 className="hero-title-dark text-5xl md:text-7xl">Services worth your time</h1>
        </Reveal>
        <Reveal variant="fade-up" delay={150}>
          <p className="mt-4 text-muted-foreground max-w-2xl">A hand-picked directory of hotels, restaurants and salons across Nigeria.</p>
        </Reveal>
        <Reveal variant="fade-up" delay={220}>
          <div className="mt-8 flex flex-wrap gap-2">
            {serviceCats.map((c: any) => (
              <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }} className="rounded-full border border-border px-4 py-1.5 text-sm hover:border-primary/40 hover:text-primary transition">{c.name}</Link>
            ))}
            {locations.map((l: any) => (
              <Link key={l.id} to="/location/$slug" params={{ slug: l.slug }} className="rounded-full border border-border px-4 py-1.5 text-sm hover:border-primary/40 hover:text-primary transition">{l.name}</Link>
            ))}
          </div>
        </Reveal>
      </section>
      <section className="container-socii pb-24">
        {services.length === 0 ? (
          <p className="text-muted-foreground py-10">No services yet.</p>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((s: any, i: number) => (
              <Reveal key={s.id} variant="fade-up" delay={(i % 8) * 50}><ServiceCard s={s} /></Reveal>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
