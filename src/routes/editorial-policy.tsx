import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/socii/SiteLayout";

export const Route = createFileRoute("/editorial-policy")({
  head: () => ({
    meta: [
      { title: "Editorial policy — Socii" },
      { name: "description", content: "How Socii curates listings and recommendations." },
      { property: "og:url", content: "/editorial-policy" },
    ],
    links: [{ rel: "canonical", href: "/editorial-policy" }],
  }),
  component: () => (
    <SiteLayout>
      <section className="container-socii py-20 md:py-28 max-w-3xl">
        <h1 className="font-display text-4xl md:text-5xl">Editorial policy</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">Socii's recommendations are independent. We curate based on quality, value, taste and trust.</p>
        <p className="mt-5 text-muted-foreground leading-relaxed">Businesses cannot pay to be added or promoted dishonestly. We may accept paid promotion in clearly labelled "Promoted" sections, but never disguise it as editorial.</p>
        <p className="mt-5 text-muted-foreground leading-relaxed">Errors are corrected promptly. If you spot one, write to us.</p>
      </section>
    </SiteLayout>
  ),
});
