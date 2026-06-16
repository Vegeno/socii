import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { listAllCategories } from "@/lib/listings.functions";

const q = queryOptions({ queryKey: ["all-cats-page"], queryFn: () => listAllCategories() });

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "All categories | Socii" },
      { name: "description", content: "Every service and product category curated on Socii." },
      { property: "og:url", content: "/categories" },
    ],
    links: [{ rel: "canonical", href: "/categories" }],
  }),
  loader: ({ context }) => { context.queryClient.ensureQueryData(q); },
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(q);
  const services = data.filter((c: any) => c.type === "service" || c.type === "both");
  const products = data.filter((c: any) => c.type === "commodity" || c.type === "both");
  return (
    <SiteLayout>
      <section className="container-socii pt-16 pb-10 md:pt-24">
        <h1 className="font-display text-4xl md:text-5xl">All categories</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Every corner of Socii, neatly organised.</p>
      </section>
      <section className="container-socii pb-24 grid gap-12 md:grid-cols-2">
        <Group title="Services" items={services} />
        <Group title="Products" items={products} />
      </section>
    </SiteLayout>
  );
}

function Group({ title, items }: { title: string; items: any[] }) {
  return (
    <div>
      <h2 className="font-display text-2xl mb-6">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((c) => (
          <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }} className="rounded-2xl border border-border bg-card p-5 hover:border-primary/40 hover:shadow-soft transition">
            <p className="font-display text-lg">{c.name}</p>
            {c.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{c.description}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
