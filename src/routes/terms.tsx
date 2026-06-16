import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/socii/SiteLayout";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of service — Socii" },
      { name: "description", content: "Terms governing your use of Socii." },
      { property: "og:url", content: "/terms" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: () => (
    <SiteLayout>
      <section className="container-socii py-20 md:py-28 max-w-3xl">
        <h1 className="font-display text-4xl md:text-5xl">Terms</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">Use Socii responsibly. We provide curated recommendations and links to third-party partners. We're not the seller of the products and services listed — the partner is.</p>
        <p className="mt-5 text-muted-foreground leading-relaxed">We make every effort to keep prices and details accurate, but they can change. Always confirm on the partner's site before buying.</p>
        <p className="mt-5 text-muted-foreground leading-relaxed">Don't abuse the platform — automated scraping, spam clicks and fraudulent activity may result in access being revoked.</p>
      </section>
    </SiteLayout>
  ),
});
