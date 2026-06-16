import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/socii/SiteLayout";

function makePolicy(title: string, intro: string, body: string[]) {
  return () => (
    <SiteLayout>
      <section className="container-socii py-20 md:py-28 max-w-3xl">
        <h1 className="font-display text-4xl md:text-5xl">{title}</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">{intro}</p>
        {body.map((p, i) => <p key={i} className="mt-5 text-muted-foreground leading-relaxed whitespace-pre-line">{p}</p>)}
      </section>
    </SiteLayout>
  );
}

export const Route = createFileRoute("/affiliate-disclosure")({
  head: () => ({
    meta: [
      { title: "Affiliate disclosure — Socii" },
      { name: "description", content: "How Socii makes money: an honest affiliate disclosure." },
      { property: "og:url", content: "/affiliate-disclosure" },
    ],
    links: [{ rel: "canonical", href: "/affiliate-disclosure" }],
  }),
  component: makePolicy(
    "Affiliate disclosure",
    "Socii participates in affiliate programs. When you click certain links and complete a purchase or booking, we may earn a commission at no extra cost to you.",
    [
      "We work with partners including Amazon, Jumia, Konga, AliExpress and selected local businesses.",
      "Editorial independence is non-negotiable. The affiliate relationship never influences which products or services we recommend — recommendations are made on merit.",
      "If you'd like to learn more about a specific recommendation, contact us any time.",
    ],
  ),
});
