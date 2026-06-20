import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ProductCard } from "@/components/socii/ListingCard";
import { Reveal } from "@/components/socii/Reveal";
import { listProducts, listAllCategories } from "@/lib/listings.functions";

const q = queryOptions({ queryKey: ["all-products"], queryFn: () => listProducts({ data: { limit: 60 } }) });
const cq = queryOptions({ queryKey: ["all-categories"], queryFn: () => listAllCategories() });

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Products — Phones, laptops, fashion in Nigeria | Socii" },
      { name: "description", content: "Browse curated products across Nigeria: phones, laptops, fashion and more. Trusted picks with affiliate links to Jumia, Konga and Amazon." },
      { property: "og:title", content: "Products — Socii" },
      { property: "og:url", content: "/products" },
    ],
    links: [{ rel: "canonical", href: "/products" }],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(q);
    context.queryClient.ensureQueryData(cq);
  },
  component: ProductsPage,
});

function ProductsPage() {
  const { data: products } = useSuspenseQuery(q);
  const { data: categories } = useSuspenseQuery(cq);
  const productCats = categories.filter((c: any) => c.type === "commodity" || c.type === "both");
  return (
    <SiteLayout>
      <section className="container-socii pt-16 pb-10 md:pt-24">
        <Reveal variant="fade-up"><p className="chip mb-4">Pillar two</p></Reveal>
        <Reveal variant="fade-up" delay={60}>
          <h1 className="hero-title-dark text-5xl md:text-7xl">Products worth buying</h1>
        </Reveal>
        <Reveal variant="fade-up" delay={150}>
          <p className="mt-4 text-muted-foreground max-w-2xl">Phones, laptops, fashion and lifestyle picks — chosen by Socii editors and linked to trusted partners.</p>
        </Reveal>
        {productCats.length > 0 && (
          <Reveal variant="fade-up" delay={220}>
            <div className="mt-8 flex flex-wrap gap-2">
              {productCats.map((c: any) => (
                <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }} className="rounded-full border border-border px-4 py-1.5 text-sm hover:border-primary/40 hover:text-primary transition">
                  {c.name}
                </Link>
              ))}
            </div>
          </Reveal>
        )}
      </section>
      <section className="container-socii pb-24">
        {products.length === 0 ? (
          <p className="text-muted-foreground py-10">No products yet.</p>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p: any, i: number) => (
              <Reveal key={p.id} variant="fade-up" delay={(i % 8) * 50}><ProductCard p={p} /></Reveal>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
