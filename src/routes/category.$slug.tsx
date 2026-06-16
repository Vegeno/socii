import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ProductCard, ServiceCard } from "@/components/socii/ListingCard";
import { getCategoryBySlug } from "@/lib/listings.functions";

const q = (slug: string) => queryOptions({ queryKey: ["category", slug], queryFn: () => getCategoryBySlug({ data: { slug } }) });

export const Route = createFileRoute("/category/$slug")({
  loader: async ({ context, params }) => {
    const d = await context.queryClient.ensureQueryData(q(params.slug));
    if (!d) throw notFound();
    return d;
  },
  head: ({ loaderData }: { loaderData?: any }) => {
    const c = loaderData?.category;
    if (!c) return { meta: [{ title: "Not found" }] };
    return {
      meta: [
        { title: `${c.name} — Socii` },
        { name: "description", content: c.description || `Browse ${c.name} on Socii.` },
        { property: "og:title", content: `${c.name} — Socii` },
        { property: "og:url", content: `/category/${c.slug}` },
      ],
      links: [{ rel: "canonical", href: `/category/${c.slug}` }],
    };
  },
  component: CategoryPage,
  notFoundComponent: () => <SiteLayout><div className="container-socii py-24"><h1>Category not found</h1></div></SiteLayout>,
  errorComponent: ({ error }) => <SiteLayout><div className="container-socii py-24"><p>{error.message}</p></div></SiteLayout>,
});

function CategoryPage() {
  const params = Route.useParams();
  const { data } = useSuspenseQuery(q(params.slug));
  const { category, products, services, children } = data!;
  return (
    <SiteLayout>
      <section className="container-socii pt-16 pb-10 md:pt-24">
        <p className="chip mb-4 capitalize">{category.type}</p>
        <h1 className="font-display text-4xl md:text-5xl">{category.name}</h1>
        {category.description && <p className="mt-3 text-muted-foreground max-w-2xl">{category.description}</p>}
        {children.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {children.map((c: any) => <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }} className="rounded-full border border-border px-4 py-1.5 text-sm hover:border-primary/40">{c.name}</Link>)}
          </div>
        )}
      </section>
      {services.length > 0 && (
        <section className="container-socii pb-20">
          <h2 className="font-display text-2xl mb-8">Services</h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((s: any) => <ServiceCard key={s.id} s={s} />)}
          </div>
        </section>
      )}
      {products.length > 0 && (
        <section className="container-socii pb-24">
          <h2 className="font-display text-2xl mb-8">Products</h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p: any) => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>
      )}
      {products.length === 0 && services.length === 0 && (
        <section className="container-socii pb-24"><p className="text-muted-foreground">Nothing here yet — check back soon.</p></section>
      )}
    </SiteLayout>
  );
}
