import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/socii/SiteLayout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Socii — premium discovery for Nigeria" },
      { name: "description", content: "Socii is a premium discovery platform built around two pillars: services and products. Made in Nigeria, designed for the world." },
      { property: "og:title", content: "About Socii" },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: () => (
    <SiteLayout>
      <section className="container-socii py-20 md:py-28 max-w-3xl">
        <p className="chip mb-5">Our story</p>
        <h1 className="font-display text-4xl md:text-6xl leading-tight">A modern way to discover what's worth your time and money.</h1>
        <p className="mt-8 text-lg text-muted-foreground leading-relaxed">
          Socii brings together two pillars — <strong className="text-foreground">services</strong> and <strong className="text-foreground">products</strong> — into one trusted home. Built for Nigeria, designed for the world.
        </p>
        <p className="mt-6 text-muted-foreground leading-relaxed">
          We curate hotels, restaurants and salons worth visiting, and pair them with phones, laptops and fashion worth buying. Every listing is hand-picked by editors who care about taste and quality.
        </p>
        <p className="mt-6 text-muted-foreground leading-relaxed">
          We earn a small commission when you click through to our partners — it never costs you more, and it helps keep Socii independent and editorial-first.
        </p>
      </section>
    </SiteLayout>
  ),
});
