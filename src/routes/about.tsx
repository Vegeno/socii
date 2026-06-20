import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { Reveal } from "@/components/socii/Reveal";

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
        <Reveal variant="fade-up"><p className="chip mb-5">Our story</p></Reveal>
        <Reveal variant="fade-up" delay={60}>
          <h1 className="hero-title-dark text-5xl md:text-7xl">A modern way to discover what's worth your time and money.</h1>
        </Reveal>
        <Reveal variant="fade-up" delay={160}>
          <p className="mt-8 text-lg text-muted-foreground leading-relaxed">
            Socii brings together two pillars — <strong className="text-foreground">services</strong> and <strong className="text-foreground">products</strong> — into one trusted home. Made in Nigeria.
          </p>
        </Reveal>
        <Reveal variant="fade-up" delay={240}>
          <p className="mt-6 text-muted-foreground leading-relaxed">
            We curate hotels, restaurants and salons worth visiting, and pair them with phones, laptops and fashion worth buying. Every listing is hand-picked by editors who care about taste and quality.
          </p>
        </Reveal>
        <Reveal variant="fade-up" delay={320}>
          <p className="mt-6 text-muted-foreground leading-relaxed">
            We earn a small commission when you click through to our partners — it never costs you more, and it helps keep Socii independent and editorial-first.
          </p>
        </Reveal>
      </section>
    </SiteLayout>
  ),
});
