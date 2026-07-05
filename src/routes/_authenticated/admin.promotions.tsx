import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import {
  adminListPromotions,
  adminSavePromotion,
  adminDeletePromotion,
  adminListProducts,
  adminListServices,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/promotions")({ component: Page });

function todayIso() { return new Date().toISOString().slice(0, 10); }

function Page() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-promotions"], queryFn: () => adminListPromotions() });
  const { data: products } = useQuery({ queryKey: ["admin-products"], queryFn: () => adminListProducts() });
  const { data: services } = useQuery({ queryKey: ["admin-services"], queryFn: () => adminListServices() });
  const save = useServerFn(adminSavePromotion);
  const del = useServerFn(adminDeletePromotion);
  const [busy, setBusy] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<any>({
    listing_type: "product",
    product_id: "",
    service_id: "",
    title: "",
    description: "",
    discount_label: "",
    starts_at: todayIso(),
    ends_at: "",
    is_active: true,
  });
  const [err, setErr] = useState<string | null>(null);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      const payload: any = {
        listing_type: form.listing_type,
        product_id: form.listing_type === "product" ? form.product_id || null : null,
        service_id: form.listing_type === "service" ? form.service_id || null : null,
        title: form.title.trim(),
        description: form.description?.trim() || null,
        discount_label: form.discount_label?.trim() || null,
        starts_at: new Date(form.starts_at).toISOString(),
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
        is_active: !!form.is_active,
      };
      await save({ data: payload });
      qc.invalidateQueries({ queryKey: ["admin-promotions"] });
      qc.invalidateQueries({ queryKey: ["homepage"] });
      setShowForm(false);
      setForm({ ...form, title: "", description: "", discount_label: "", product_id: "", service_id: "" });
    } catch (e: any) { setErr(e?.message ?? "Could not save"); }
  }

  async function toggle(p: any) {
    setBusy(p.id);
    try {
      await save({ data: {
        id: p.id, listing_type: p.listing_type,
        product_id: p.product_id, service_id: p.service_id,
        title: p.title, description: p.description, discount_label: p.discount_label,
        starts_at: p.starts_at, ends_at: p.ends_at,
        is_active: !p.is_active,
      } as any });
      qc.invalidateQueries({ queryKey: ["admin-promotions"] });
      qc.invalidateQueries({ queryKey: ["homepage"] });
    } finally { setBusy(null); }
  }
  async function onDelete(id: string) {
    if (!confirm("Delete this promotion?")) return;
    await del({ data: { id } });
    qc.invalidateQueries({ queryKey: ["admin-promotions"] });
    qc.invalidateQueries({ queryKey: ["homepage"] });
  }

  function status(p: any) {
    const now = Date.now();
    const starts = p.starts_at ? new Date(p.starts_at).getTime() : 0;
    const ends = p.ends_at ? new Date(p.ends_at).getTime() : Infinity;
    if (!p.is_active) return "Paused";
    if (now < starts) return "Scheduled";
    if (now > ends) return "Expired";
    return "Live";
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Promotions</h1>
          <p className="mt-1 text-sm text-muted-foreground">Promotions automatically activate and expire based on their dates.</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
          <Plus className="size-4" /> {showForm ? "Close" : "New promotion"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={onCreate} className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="block text-xs text-muted-foreground mb-1.5">Attach to</span>
              <select className={inp} value={form.listing_type} onChange={(e) => setForm({ ...form, listing_type: e.target.value })}>
                <option value="product">Product</option>
                <option value="service">Service</option>
              </select>
            </label>
            {form.listing_type === "product" ? (
              <label className="block text-sm">
                <span className="block text-xs text-muted-foreground mb-1.5">Product</span>
                <select required className={inp} value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })}>
                  <option value="">— Select —</option>
                  {(products ?? []).map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
            ) : (
              <label className="block text-sm">
                <span className="block text-xs text-muted-foreground mb-1.5">Service</span>
                <select required className={inp} value={form.service_id} onChange={(e) => setForm({ ...form, service_id: e.target.value })}>
                  <option value="">— Select —</option>
                  {(services ?? []).map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
            )}
            <label className="block text-sm sm:col-span-2">
              <span className="block text-xs text-muted-foreground mb-1.5">Title</span>
              <input required className={inp} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="block text-xs text-muted-foreground mb-1.5">Discount label</span>
              <input className={inp} placeholder="e.g. 20% OFF" value={form.discount_label} onChange={(e) => setForm({ ...form, discount_label: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="block text-xs text-muted-foreground mb-1.5">Starts at</span>
              <input type="date" required className={inp} value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="block text-xs text-muted-foreground mb-1.5">Ends at (optional)</span>
              <input type="date" className={inp} value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
            </label>
            <label className="flex items-center gap-2 text-sm mt-6">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Active
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="block text-xs text-muted-foreground mb-1.5">Description</span>
              <textarea rows={3} className={inp} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
          </div>
          {err && <p className="text-xs text-destructive">{err}</p>}
          <div className="flex gap-2">
            <button className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Save promotion</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-input px-5 py-2.5 text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
            <tr><th className="text-left p-3">Title</th><th className="text-left p-3">Listing</th><th className="text-left p-3">Window</th><th className="text-left p-3">Status</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((p: any) => (
              <tr key={p.id} className="border-b border-border/40 last:border-0">
                <td className="p-3 font-medium">{p.title}</td>
                <td className="p-3 text-muted-foreground">{p.products?.name ?? p.services?.name ?? "—"}</td>
                <td className="p-3 text-muted-foreground text-xs">{new Date(p.starts_at).toLocaleDateString()} → {p.ends_at ? new Date(p.ends_at).toLocaleDateString() : "∞"}</td>
                <td className="p-3"><span className="chip">{status(p)}</span></td>
                <td className="p-3 text-right space-x-3">
                  <button onClick={() => toggle(p)} disabled={busy === p.id} className="text-xs text-primary">{p.is_active ? "Pause" : "Resume"}</button>
                  <button onClick={() => onDelete(p.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4 inline" /></button>
                </td>
              </tr>
            ))}
            {(!data || data.length === 0) && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground text-sm">No promotions yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const inp = "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40";
