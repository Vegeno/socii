import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { trackClick } from "@/lib/tracking.functions";
import { getSessionId, detectUA } from "@/lib/session";

type Link = { id: string; network: string; url: string; label: string | null };

const networkLabel: Record<string, string> = {
  amazon: "Amazon", jumia: "Jumia", konga: "Konga", aliexpress: "AliExpress", local: "WhatsApp",
};

export function AffiliateButtons({
  links,
  listingType,
  productId,
  serviceId,
}: {
  links: Link[];
  listingType: "product" | "service";
  productId?: string;
  serviceId?: string;
}) {
  const track = useServerFn(trackClick);
  const [loading, setLoading] = useState<string | null>(null);
  if (!links.length) return null;

  async function onClick(link: Link) {
    setLoading(link.id);
    try {
      const ua = detectUA();
      const r = await track({
        data: {
          listingType,
          productId: productId ?? null,
          serviceId: serviceId ?? null,
          affiliateLinkId: link.id,
          sessionId: getSessionId(),
          device: ua.device,
          os: ua.os,
          browser: ua.browser,
          userAgent: ua.ua,
        },
      });
      const url = r.url ?? link.url;
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      window.open(link.url, "_blank", "noopener,noreferrer");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link, i) => (
        <button
          key={link.id}
          onClick={() => onClick(link)}
          disabled={loading === link.id}
          className={
            (i === 0
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground") +
            " inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
          }
        >
          {loading === link.id ? "Opening…" : link.label || `Buy on ${networkLabel[link.network] ?? link.network}`}
        </button>
      ))}
    </div>
  );
}
