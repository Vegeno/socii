import { Link } from "@tanstack/react-router";
import { Star, MapPin } from "lucide-react";
import { formatNaira } from "@/lib/format";

type Common = {
  slug: string;
  name: string;
  short_description?: string | null;
  images?: any;
  rating?: number | null;
  review_count?: number | null;
  is_featured?: boolean;
};

type ProductLike = Common & { price?: number | null; currency?: string | null; brand?: string | null };
type ServiceLike = Common & { price_from?: number | null; currency?: string | null; address?: string | null; locations?: { name: string } | null };

function firstImage(images: any) {
  if (Array.isArray(images) && images.length) return images[0];
  return "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200";
}

export function ProductCard({ p }: { p: ProductLike }) {
  return (
    <Link to="/product/$slug" params={{ slug: p.slug }} className="group block">
      <div className="overflow-hidden rounded-2xl bg-surface-elevated border border-border/60 shadow-soft transition group-hover:shadow-elegant">
        <div className="aspect-[4/3] overflow-hidden bg-muted">
          <img loading="lazy" src={firstImage(p.images)} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="p-5">
          {p.brand && <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">{p.brand}</p>}
          <h3 className="font-display text-lg leading-snug text-foreground group-hover:text-primary transition-colors">{p.name}</h3>
          <div className="mt-3 flex items-center justify-between">
            <span className="font-medium">{formatNaira(p.price ?? null, p.currency ?? "NGN")}</span>
            {p.rating != null && Number(p.rating) > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="size-3.5 fill-gold text-gold" /> {Number(p.rating).toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export function ServiceCard({ s }: { s: ServiceLike }) {
  return (
    <Link to="/service/$slug" params={{ slug: s.slug }} className="group block">
      <div className="overflow-hidden rounded-2xl bg-surface-elevated border border-border/60 shadow-soft transition group-hover:shadow-elegant">
        <div className="aspect-[4/3] overflow-hidden bg-muted">
          <img loading="lazy" src={firstImage(s.images)} alt={s.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className="p-5">
          <h3 className="font-display text-lg leading-snug text-foreground group-hover:text-primary transition-colors">{s.name}</h3>
          {s.short_description && <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">{s.short_description}</p>}
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="size-3.5" /> {s.locations?.name ?? s.address ?? "Nigeria"}
            </span>
            {s.rating != null && Number(s.rating) > 0 && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Star className="size-3.5 fill-gold text-gold" /> {Number(s.rating).toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
