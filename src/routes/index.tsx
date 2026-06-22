import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, ShoppingBag, Compass } from "lucide-react";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { ProductCard, ServiceCard } from "@/components/socii/ListingCard";
import { Reveal } from "@/components/socii/Reveal";
import { HeroSearch } from "@/components/socii/HeroSearch";
import { PartnerMarquee } from "@/components/socii/PartnerMarquee";
import { getHomepage } from "@/lib/listings.functions";
import heroAsset from "@/assets/socii-hero.jpg.asset.json";


const homepageQuery = queryOptions({ queryKey: ["homepage"], queryFn: () => getHomepage() });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Socii — Discover trusted services and products in Nigeria" },
      { name: "description", content: "Find the best hotels, restaurants, salons, phones, laptops and more across Nigeria. Curated by Socii." },
      { property: "og:title", content: "Socii — Discover trusted services and products in Nigeria" },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  loader: ({ context }) => { context.queryClient.ensureQueryData(homepageQuery); },
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(homepageQuery);
  return (
    <SiteLayout>
      <Hero />
      <Pillars />
      <CategoriesStrip categories={data.categories} />
      <ListingSection title="Featured services" subtitle="Hand-picked stays, tables and salons" link={{ to: "/services", label: "All services" }}>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {(data.featuredServices.length ? data.featuredServices : data.newServices).slice(0, 6).map((s: any, i: number) => (
            <Reveal key={s.id} variant="fade-up" delay={i * 70}><ServiceCard s={s} /></Reveal>
          ))}
        </div>
      </ListingSection>
      <ListingSection title="Featured products" subtitle="Editor-curated commodities worth buying" link={{ to: "/products", label: "All products" }}>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {(data.featuredProducts.length ? data.featuredProducts : data.newProducts).slice(0, 6).map((p: any, i: number) => (
            <Reveal key={p.id} variant="fade-up" delay={i * 70}><ProductCard p={p} /></Reveal>
          ))}
        </div>
      </ListingSection>
      <CitiesSection locations={data.locations} />
    </SiteLayout>
  );
}

function Hero() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img
          src={heroAsset.url}
          alt=""
          className="h-full w-full object-cover opacity-60 dark:opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.22_0.08_305)]/85 via-[oklch(0.28_0.10_310)]/75 to-[oklch(0.22_0.08_305)]/90" />
      </div>
      <div className="container-socii pt-20 pb-24 md:pt-32 md:pb-36 text-center">
        <Reveal variant="fade-up">
          <h1 className="hero-title text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white max-w-5xl mx-auto">
            Discover the best <em className="not-italic text-gold">services</em> &amp; <em className="not-italic text-gold">products</em> in Nigeria.
          </h1>
        </Reveal>
        <Reveal variant="fade-up" delay={120}>
          <p className="mt-6 text-white/85 text-base md:text-lg max-w-2xl mx-auto">
            Socii brings together hand-picked hotels, restaurants, salons, gadgets and fashion — so you spend less time searching and more time enjoying.
          </p>
        </Reveal>
        <Reveal variant="fade-up" delay={240}>
          <form
            onSubmit={(e) => { e.preventDefault(); navigate({ to: "/search", search: { q } as any }); }}
            className="mt-10 mx-auto flex max-w-2xl items-center gap-2 rounded-full bg-white/95 p-1.5 shadow-2xl"
          >
            <Search className="ml-4 size-5 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search hotels in Abuja, iPhone 15, fashion…"
              className="flex-1 bg-transparent px-2 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              aria-label="Search Socii"
            />
            <button className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90">Search</button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Pillars() {
  return (
    <section className="container-socii py-20 md:py-28">
      <div className="grid gap-10 md:grid-cols-2">
        <Reveal variant="slide-right" delay={0}>
          <PillarCard
            icon={<Building2 className="size-6" />}
            label="Pillar one"
            title="Services"
            desc="Hotels, restaurants, salons and more — the places worth your time, vetted by people who care about taste."
            to="/services"
          />
        </Reveal>
        <Reveal variant="slide-left" delay={80}>
          <PillarCard
            icon={<ShoppingBag className="size-6" />}
            label="Pillar two"
            title="Products"
            desc="Phones, laptops, fashion and lifestyle picks worth buying, with affiliate links to trusted partners."
            to="/products"
          />
        </Reveal>
      </div>
    </section>
  );
}

function PillarCard({ icon, label, title, desc, to }: any) {
  return (
    <Link to={to} className="group relative block overflow-hidden rounded-3xl border border-border bg-card p-8 md:p-10 shadow-soft transition hover:shadow-elegant">
      <div className="absolute -right-12 -top-12 size-48 rounded-full bg-primary/10 blur-3xl transition group-hover:bg-primary/20" />
      <div className="relative">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">{icon}</span>
        <p className="mt-5 text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
        <h2 className="mt-2 font-display text-4xl md:text-5xl text-foreground">{title}</h2>
        <p className="mt-4 text-muted-foreground max-w-md leading-relaxed">{desc}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary">
          Explore <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function CategoriesStrip({ categories }: { categories: any[] }) {
  if (!categories.length) return null;
  return (
    <section className="container-socii pb-20 md:pb-28">
      <Reveal variant="fade-up"><SectionHeader title="Popular categories" subtitle="Start your discovery here" /></Reveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {categories.slice(0, 6).map((c: any, i: number) => (
          <Reveal key={c.id} variant="fade-up" delay={i * 60}>
            <Link to="/category/$slug" params={{ slug: c.slug }} className="group flex flex-col items-center rounded-2xl border border-border bg-card p-6 transition hover:shadow-soft hover:border-primary/40">
              <span className="grid size-12 place-items-center rounded-xl bg-primary-soft text-primary"><Compass className="size-5" /></span>
              <p className="mt-4 font-display text-base text-foreground">{c.name}</p>
              <p className="mt-1 text-xs text-muted-foreground capitalize">{c.type}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function CitiesSection({ locations }: { locations: any[] }) {
  if (!locations.length) return null;
  return (
    <section className="container-socii py-20 md:py-28">
      <Reveal variant="fade-up"><SectionHeader title="Explore by city" subtitle="From Lagos to Calabar — discovery, neighbourhood by neighbourhood" /></Reveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {locations.map((l: any, i: number) => (
          <Reveal key={l.id} variant="scale-in" delay={i * 60}>
            <Link to="/location/$slug" params={{ slug: l.slug }} className="group relative block aspect-[5/3] overflow-hidden rounded-2xl border border-border">
              <img loading="lazy" src={l.image_url || `https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200&q=60`} alt={l.name} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-xs uppercase tracking-widest text-white/70">{l.region}</p>
                <p className="font-display text-2xl">{l.name}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function SectionHeader({ title, subtitle, link }: { title: string; subtitle?: string; link?: { to: any; label: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-3xl md:text-4xl text-foreground">{title}</h2>
        {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
      </div>
      {link && (
        <Link to={link.to} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:opacity-80">
          {link.label} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

function ListingSection({ title, subtitle, link, children }: { title: string; subtitle?: string; link?: any; children: React.ReactNode }) {
  return (
    <section className="container-socii py-20 md:py-28">
      <Reveal variant="fade-up"><SectionHeader title={title} subtitle={subtitle} link={link} /></Reveal>
      <div className="mt-12">{children}</div>
    </section>
  );
}
