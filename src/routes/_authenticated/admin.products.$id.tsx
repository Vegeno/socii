import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { adminGetProduct, adminSaveProduct, adminListCategories } from "@/lib/admin.functions";
import { AffiliateLinksPanel } from "@/components/socii/AffiliateLinksPanel";

export const Route = createFileRoute("/_authenticated/admin/products/$id")({ component: Page });

function Page() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-product", id], queryFn: () => adminGetProduct({ data: { id } }), enabled: !isNew });
  const { data: cats } = useQuery({ queryKey: ["admin-cats"], queryFn: () => adminListCategories() });
  const save = useServerFn(adminSaveProduct);
  const [form, setForm] = useState<any>({
    slug: "", name: "", short_description: "", description: "", price: null, currency: "NGN",
    brand: "", category_id: null, images: [], features: [], is_published: true, is_featured: false,
  });
  const [imagesText, setImagesText] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data?.product) {
      const p = data.product;
      setForm({ ...p, price: p.price ?? null });
      setImagesText(Array.isArray(p.images) ? p.images.join("\n") : "");
      setFeaturesText(Array.isArray(p.features) ? p.features.join("\n") : "");
    }
  }, [data]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      const payload = {
        ...(isNew ? {} : { id }),
        slug: form.slug,
        name: form.name,
        short_description: form.short_description || null,
        description: form.description || null,
        price: form.price ? Number(form.price) : null,
        currency: form.currency || "NGN",
        brand: form.brand || null,
        category_id: form.category_id || null,
        images: imagesText.split("\n").map((s) => s.trim()).filter(Boolean),
        features: featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
        is_published: !!form.is_published,
        is_featured: !!form.is_featured,
      };
      const r = await save({ data: payload as any });
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      qc.invalidateQueries({ queryKey: ["homepage"] });
      if (isNew && r.id) nav({ to: "/admin/products/$id", params: { id: r.id } });
      else nav({ to: "/admin/products" });

    } catch (e: any) {
      setErr(e?.message ?? "Could not save");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl">{isNew ? "New product" : "Edit product"}</h1>
        <Link to="/admin/products" className="text-sm text-muted-foreground hover:text-foreground">← Back</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inp} /></F>
        <F label="Slug (lowercase-hyphens)"><input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inp} pattern="[a-z0-9-]+" /></F>
        <F label="Brand"><input value={form.brand ?? ""} onChange={(e) => setForm({ ...form, brand: e.target.value })} className={inp} /></F>
        <F label="Category">
          <select value={form.category_id ?? ""} onChange={(e) => setForm({ ...form, category_id: e.target.value || null })} className={inp}>
            <option value="">—</option>
            {(cats ?? []).filter((c: any) => c.type === "commodity" || c.type === "both").map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </F>
        <F label="Price (NGN)"><input type="number" value={form.price ?? ""} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inp} /></F>
        <F label="Currency"><input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} className={inp} /></F>
      </div>
      <F label="Short description"><input value={form.short_description ?? ""} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className={inp} maxLength={300} /></F>
      <F label="Description"><textarea rows={6} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inp} /></F>
      <F label="Image URLs (one per line)"><textarea rows={4} value={imagesText} onChange={(e) => setImagesText(e.target.value)} className={inp} /></F>
      <F label="Features (one per line)"><textarea rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className={inp} /></F>
      <div className="flex items-center gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> Published</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured</label>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button disabled={busy} className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground disabled:opacity-50">{busy ? "Saving…" : "Save product"}</button>
      {!isNew && <AffiliateLinksPanel listingType="product" listingId={id} />}
    </form>
  );
}


const inp = "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40";
function F({ label, children }: any) { return <label className="block"><span className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</span>{children}</label>; }
