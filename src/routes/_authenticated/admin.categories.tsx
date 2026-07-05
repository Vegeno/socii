import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2 } from "lucide-react";
import { adminListCategories, adminSaveCategory, adminDeleteCategory } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/categories")({ component: Page });

const inp = "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary/40";

function Page() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-categories"], queryFn: () => adminListCategories() });
  const save = useServerFn(adminSaveCategory);
  const del = useServerFn(adminDeleteCategory);
  const [draft, setDraft] = useState<any>({ name: "", slug: "", type: "both", parent_id: null, description: "" });
  const [editing, setEditing] = useState<any | null>(null);

  function invalidatePublic() {
    qc.invalidateQueries({ queryKey: ["admin-categories"] });
    qc.invalidateQueries({ queryKey: ["homepage"] });
  }
  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    await save({ data: { ...draft, sort_order: (data?.length ?? 0) } as any });
    setDraft({ name: "", slug: "", type: "both", parent_id: null, description: "" });
    invalidatePublic();
  }
  async function onUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await save({ data: editing as any });
    setEditing(null);
    invalidatePublic();
  }
  async function onDelete(id: string) {
    if (!confirm("Delete this category?")) return;
    await del({ data: { id } });
    invalidatePublic();
  }


  return (
    <div className="space-y-8 max-w-3xl">
      <h1 className="font-display text-3xl">Categories</h1>
      <form onSubmit={onCreate} className="grid gap-3 sm:grid-cols-5 items-end rounded-2xl border border-border bg-card p-5">
        <label className="sm:col-span-2"><span className="block text-xs text-muted-foreground mb-1.5">Name</span><input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={inp} /></label>
        <label className="sm:col-span-2"><span className="block text-xs text-muted-foreground mb-1.5">Slug</span><input required pattern="[a-z0-9-]+" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} className={inp} /></label>
        <label><span className="block text-xs text-muted-foreground mb-1.5">Type</span>
          <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })} className={inp}>
            <option value="both">Both</option><option value="service">Service</option><option value="commodity">Product</option>
          </select>
        </label>
        <label className="sm:col-span-4"><span className="block text-xs text-muted-foreground mb-1.5">Description (optional)</span><input value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={inp} /></label>
        <button className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm text-primary-foreground"><Plus className="size-4" /> Add</button>
      </form>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
            <tr><th className="text-left p-3">Name</th><th className="text-left p-3">Slug</th><th className="text-left p-3">Type</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((c: any) => editing?.id === c.id ? (
              <tr key={c.id}><td colSpan={4} className="p-3">
                <form onSubmit={onUpdate} className="grid gap-2 sm:grid-cols-5 items-end">
                  <input className={inp + " sm:col-span-2"} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                  <input className={inp + " sm:col-span-2"} value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
                  <select className={inp} value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })}>
                    <option value="both">Both</option><option value="service">Service</option><option value="commodity">Product</option>
                  </select>
                  <div className="sm:col-span-5 flex gap-2"><button className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">Save</button><button type="button" onClick={() => setEditing(null)} className="text-sm text-muted-foreground">Cancel</button></div>
                </form>
              </td></tr>
            ) : (
              <tr key={c.id} className="border-b border-border/40 last:border-0">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3 text-muted-foreground">{c.slug}</td>
                <td className="p-3 text-muted-foreground capitalize">{c.type}</td>
                <td className="p-3 text-right space-x-3">
                  <button onClick={() => setEditing(c)} className="text-xs text-primary">Edit</button>
                  <button onClick={() => onDelete(c.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4 inline" /></button>
                </td>
              </tr>
            ))}
            {(!data || data.length === 0) && <tr><td colSpan={4} className="p-6 text-center text-muted-foreground text-sm">No categories yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
