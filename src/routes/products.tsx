import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ProductCard } from "@/components/socii/ListingCard";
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
        <p className="chip mb-4">Pillar two</p>
        <h1 className="font-display text-4xl md:text-5xl text-foreground">Products worth buying</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Phones, laptops, fashion and lifestyle picks — chosen by Socii editors and linked to trusted partners.</p>
        {productCats.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {productCats.map((c: any) => (
              <Link key={c.id} to="/category/$slug" params={{ slug: c.slug }} className="rounded-full border border-border px-4 py-1.5 text-sm hover:border-primary/40 hover:text-primary transition">
                {c.name}
              </Link>
            ))}
          </div>
        )}
      </section>
      <section className="container-socii pb-24">
        {products.length === 0 ? (
          <p className="text-muted-foreground py-10">No products yet.</p>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p: any) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
