import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/socii/SiteLayout";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy policy — Socii" },
      { name: "description", content: "How Socii handles your data, in plain English." },
      { property: "og:url", content: "/privacy" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: () => (
    <SiteLayout>
      <section className="container-socii py-20 md:py-28 max-w-3xl">
        <h1 className="font-display text-4xl md:text-5xl">Privacy</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">We collect the minimum needed to run Socii: anonymous usage data (page views, clicks, device type), and any details you send us via contact forms or newsletter sign-up.</p>
        <p className="mt-5 text-muted-foreground leading-relaxed">We never sell personal data. We hash IP addresses before storing them so they cannot identify you on their own.</p>
        <p className="mt-5 text-muted-foreground leading-relaxed">If you'd like your data deleted, write to us — we'll handle it promptly.</p>
      </section>
    </SiteLayout>
  ),
});
