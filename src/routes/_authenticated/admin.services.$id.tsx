import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { adminGetService, adminSaveService, adminListCategories, adminListLocations } from "@/lib/admin.functions";
import { AffiliateLinksPanel } from "@/components/socii/AffiliateLinksPanel";

export const Route = createFileRoute("/_authenticated/admin/services/$id")({ component: Page });

function Page() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-service", id], queryFn: () => adminGetService({ data: { id } }), enabled: !isNew });
  const { data: cats } = useQuery({ queryKey: ["admin-cats"], queryFn: () => adminListCategories() });
  const { data: locs } = useQuery({ queryKey: ["admin-locs"], queryFn: () => adminListLocations() });
  const save = useServerFn(adminSaveService);
  const [form, setForm] = useState<any>({
    slug: "", name: "", short_description: "", description: "", category_id: null, location_id: null,
    address: "", phone: "", whatsapp: "", email: "", website: "", price_from: null, is_published: true, is_featured: false,
  });
  const [imagesText, setImagesText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data?.service) {
      const s = data.service;
      setForm({ ...s });
      setImagesText(Array.isArray(s.images) ? s.images.join("\n") : "");
    }
  }, [data]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      const payload = {
        ...(isNew ? {} : { id }),
        slug: form.slug, name: form.name,
        short_description: form.short_description || null,
        description: form.description || null,
        category_id: form.category_id || null,
        location_id: form.location_id || null,
        address: form.address || null,
        phone: form.phone || null,
        whatsapp: form.whatsapp || null,
        email: form.email || null,
        website: form.website || null,
        price_from: form.price_from ? Number(form.price_from) : null,
        images: imagesText.split("\n").map((s) => s.trim()).filter(Boolean),
        is_published: !!form.is_published,
        is_featured: !!form.is_featured,
      };
      const r = await save({ data: payload as any });
      qc.invalidateQueries({ queryKey: ["admin-services"] });
      qc.invalidateQueries({ queryKey: ["homepage"] });
      if (isNew && r.id) nav({ to: "/admin/services/$id", params: { id: r.id } });
      else nav({ to: "/admin/services" });

    } catch (e: any) { setErr(e?.message ?? "Could not save"); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl">{isNew ? "New service" : "Edit service"}</h1>
        <Link to="/admin/services" className="text-sm text-muted-foreground">← Back</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inp} /></F>
        <F label="Slug"><input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inp} pattern="[a-z0-9-]+" /></F>
        <F label="Category">
          <select value={form.category_id ?? ""} onChange={(e) => setForm({ ...form, category_id: e.target.value || null })} className={inp}>
            <option value="">—</option>
            {(cats ?? []).filter((c: any) => c.type === "service" || c.type === "both").map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </F>
        <F label="City">
          <select value={form.location_id ?? ""} onChange={(e) => setForm({ ...form, location_id: e.target.value || null })} className={inp}>
            <option value="">—</option>
            {(locs ?? []).map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </F>
        <F label="Address"><input value={form.address ?? ""} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inp} /></F>
        <F label="Phone"><input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inp} /></F>
        <F label="WhatsApp"><input value={form.whatsapp ?? ""} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className={inp} /></F>
        <F label="Website"><input value={form.website ?? ""} onChange={(e) => setForm({ ...form, website: e.target.value })} className={inp} /></F>
        <F label="Email"><input value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inp} /></F>
        <F label="Price from (NGN)"><input type="number" value={form.price_from ?? ""} onChange={(e) => setForm({ ...form, price_from: e.target.value })} className={inp} /></F>
      </div>
      <F label="Short description"><input value={form.short_description ?? ""} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className={inp} maxLength={300} /></F>
      <F label="Description"><textarea rows={6} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inp} /></F>
      <F label="Image URLs (one per line)"><textarea rows={4} value={imagesText} onChange={(e) => setImagesText(e.target.value)} className={inp} /></F>
      <div className="flex items-center gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Published</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button disabled={busy} className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground disabled:opacity-50">{busy ? "Saving…" : "Save service"}</button>
      {!isNew && <AffiliateLinksPanel listingType="service" listingId={id} />}
    </form>
  );
}


const inp = "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40";
function F({ label, children }: any) { return <label className="block"><span className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</span>{children}</label>; }
