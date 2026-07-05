import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Trash2, Plus, ExternalLink } from "lucide-react";
import { adminGetProduct, adminGetService, adminSaveLink, adminDeleteLink } from "@/lib/admin.functions";

type Props =
  | { listingType: "product"; listingId: string }
  | { listingType: "service"; listingId: string };

const NETWORKS = ["jumia", "amazon", "konga", "aliexpress", "local"] as const;

const inp = "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40";

export function AffiliateLinksPanel({ listingType, listingId }: Props) {
  const qc = useQueryClient();
  const isProduct = listingType === "product";
  const queryKey = isProduct ? ["admin-product", listingId] : ["admin-service", listingId];
  const { data } = useQuery<any>({
    queryKey,
    queryFn: async () => (isProduct
      ? await adminGetProduct({ data: { id: listingId } })
      : await adminGetService({ data: { id: listingId } })),
  });

  const save = useServerFn(adminSaveLink);
  const del = useServerFn(adminDeleteLink);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>({ network: "jumia", url: "", label: "", sort_order: 0, is_active: true });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const links = (data as any)?.links ?? [];

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await save({ data: {
        listing_type: listingType,
        product_id: isProduct ? listingId : null,
        service_id: isProduct ? null : listingId,
        network: form.network,
        url: form.url.trim(),
        label: form.label?.trim() || null,
        sort_order: Number(form.sort_order) || 0,
        is_active: !!form.is_active,
      } as any });
      qc.invalidateQueries({ queryKey });
      qc.invalidateQueries({ queryKey: ["admin-affiliate-links"] });
      setShowForm(false);
      setForm({ network: "jumia", url: "", label: "", sort_order: 0, is_active: true });
    } catch (e: any) { setErr(e?.message ?? "Could not save link"); }
  }

  async function onToggle(l: any) {
    setBusy(l.id);
    try {
      await save({ data: {
        id: l.id, listing_type: l.listing_type,
        product_id: l.product_id, service_id: l.service_id,
        network: l.network, url: l.url, label: l.label,
        sort_order: l.sort_order, is_active: !l.is_active,
      } as any });
      qc.invalidateQueries({ queryKey });
    } finally { setBusy(null); }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this affiliate link?")) return;
    await del({ data: { id } });
    qc.invalidateQueries({ queryKey });
    qc.invalidateQueries({ queryKey: ["admin-affiliate-links"] });
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg">Affiliate links</h2>
        <button type="button" onClick={() => setShowForm((v) => !v)} className="inline-flex items-center gap-1.5 text-xs text-primary font-medium">
          <Plus className="size-3.5" /> {showForm ? "Close" : "Add link"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={onCreate} className="rounded-xl border border-border/60 p-4 space-y-3 bg-background/40">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="block text-muted-foreground mb-1">Network</span>
              <select className={inp} value={form.network} onChange={(e) => setForm({ ...form, network: e.target.value })}>
                {NETWORKS.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="block text-xs">
              <span className="block text-muted-foreground mb-1">Label (optional)</span>
              <input className={inp} value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Buy on Jumia" />
            </label>
            <label className="block text-xs sm:col-span-2">
              <span className="block text-muted-foreground mb-1">URL</span>
              <input type="url" required className={inp} value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://…" />
            </label>
            <label className="block text-xs">
              <span className="block text-muted-foreground mb-1">Sort order</span>
              <input type="number" className={inp} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
            </label>
            <label className="flex items-center gap-2 text-xs mt-5">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active
            </label>
          </div>
          {err && <p className="text-xs text-destructive">{err}</p>}
          <div className="flex gap-2">
            <button className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground">Save link</button>
          </div>
        </form>
      )}

      {links.length === 0 ? (
        <p className="text-xs text-muted-foreground">No affiliate links yet.</p>
      ) : (
        <ul className="divide-y divide-border/50">
          {links.map((l: any) => (
            <li key={l.id} className="flex items-center gap-3 py-3">
              <span className="chip capitalize">{l.network}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{l.label || l.url}</p>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-muted-foreground truncate max-w-full hover:text-primary">
                  {l.url} <ExternalLink className="size-3 shrink-0" />
                </a>
              </div>
              <button type="button" onClick={() => onToggle(l)} disabled={busy === l.id} className="text-xs text-primary">
                {l.is_active ? "Disable" : "Enable"}
              </button>
              <button type="button" onClick={() => onDelete(l.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
