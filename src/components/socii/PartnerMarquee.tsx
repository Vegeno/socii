import { useQuery } from "@tanstack/react-query";
import { listActivePartners } from "@/lib/partners.functions";

export function PartnerMarquee() {
  const { data } = useQuery({
    queryKey: ["partners-active"],
    queryFn: () => listActivePartners(),
    staleTime: 10_000,
    refetchOnWindowFocus: true,
  });

  const partners = data ?? [];
  if (partners.length === 0) return null;
  const track = [...partners, ...partners];
  return (
    <section aria-label="Supporters" className="bg-[oklch(0.94_0.04_310)] dark:bg-[oklch(0.24_0.06_305)] border-y border-border/60 overflow-hidden">
      <div className="container-socii py-3 flex items-center gap-4">
        <p className="hidden md:block text-xs uppercase tracking-widest text-muted-foreground shrink-0">Trusted by</p>
        <div className="relative flex-1 overflow-hidden">
          <div className="flex gap-10 whitespace-nowrap animate-[socii-marquee_45s_linear_infinite]">
            {track.map((p: any, i: number) => (
              <a
                key={p.id + "-" + i}
                href={p.link_url || "#"}
                target={p.link_url ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground transition"
              >
                {p.logo_url ? (
                  <img src={p.logo_url} alt={p.name} className="h-7 w-auto object-contain opacity-80" loading="lazy" decoding="async" />
                ) : (
                  <span className="font-display tracking-tight">{p.name}</span>
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
