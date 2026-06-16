import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { Search } from "lucide-react";
import { useState, useEffect } from "react";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ProductCard, ServiceCard } from "@/components/socii/ListingCard";
import { searchListings } from "@/lib/listings.functions";

const schema = z.object({
  q: fallback(z.string(), "").default(""),
  type: fallback(z.enum(["all", "product", "service"]), "all").default("all"),
});

export const Route = createFileRoute("/search")({
  validateSearch: zodValidator(schema),
  head: () => ({
    meta: [
      { title: "Search Socii" },
      { name: "description", content: "Search across services and products curated on Socii." },
      { property: "og:url", content: "/search" },
    ],
    links: [{ rel: "canonical", href: "/search" }],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q, type } = Route.useSearch();
  const nav = useNavigate({ from: "/search" });
  const [term, setTerm] = useState(q);
  useEffect(() => { setTerm(q); }, [q]);

  const query = useQuery({
    queryKey: ["search", q, type],
    queryFn: () => searchListings({ data: { q, type } }),
    enabled: q.length > 0,
  });

  return (
    <SiteLayout>
      <section className="container-socii pt-16 pb-8 md:pt-24">
        <h1 className="font-display text-4xl md:text-5xl">Search</h1>
        <form
          className="mt-8 flex items-center gap-2 rounded-full border border-border bg-card p-1.5 max-w-2xl"
          onSubmit={(e) => { e.preventDefault(); nav({ search: { q: term, type } as any }); }}
        >
          <Search className="ml-4 size-5 text-muted-foreground" />
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search hotels, phones, laptops…" className="flex-1 bg-transparent px-2 py-3 text-sm outline-none" />
          <button className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Search</button>
        </form>
        <div className="mt-4 flex gap-2 text-xs">
          {(["all", "service", "product"] as const).map((t) => (
            <button key={t} onClick={() => nav({ search: { q, type: t } as any })} className={(type === t ? "bg-primary text-primary-foreground " : "bg-card text-muted-foreground ") + "rounded-full px-3.5 py-1.5 capitalize border border-border"}>
              {t}
            </button>
          ))}
        </div>
      </section>
      <section className="container-socii pb-24">
        {!q && <p className="text-muted-foreground">Type a search above to begin.</p>}
        {q && query.isLoading && <p className="text-muted-foreground">Searching…</p>}
        {q && query.data && (
          <>
            {query.data.services?.length > 0 && (
              <div className="mb-12">
                <h2 className="font-display text-2xl mb-6">Services</h2>
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {query.data.services.map((s: any) => <ServiceCard key={s.id} s={s} />)}
                </div>
              </div>
            )}
            {query.data.products?.length > 0 && (
              <div>
                <h2 className="font-display text-2xl mb-6">Products</h2>
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {query.data.products.map((p: any) => <ProductCard key={p.id} p={p} />)}
                </div>
              </div>
            )}
            {query.data.services?.length === 0 && query.data.products?.length === 0 && (
              <p className="text-muted-foreground">Nothing matched “{q}”. Try a different word.</p>
            )}
          </>
        )}
      </section>
    </SiteLayout>
  );
}
