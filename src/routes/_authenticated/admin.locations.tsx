import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2 } from "lucide-react";
import { adminListLocations, adminSaveLocation, adminDeleteLocation } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/locations")({ component: Page });

const inp = "w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary/40";

function Page() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-locations"], queryFn: () => adminListLocations() });
  const save = useServerFn(adminSaveLocation);
  const del = useServerFn(adminDeleteLocation);
  const [draft, setDraft] = useState<any>({ name: "", slug: "", region: "" });

  function invalidatePublic() {
    qc.invalidateQueries({ queryKey: ["admin-locations"] });
    qc.invalidateQueries({ queryKey: ["homepage"] });
  }
  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    await save({ data: { ...draft, sort_order: (data?.length ?? 0) } as any });
    setDraft({ name: "", slug: "", region: "" });
    invalidatePublic();
  }
  async function onDelete(id: string) {
    if (!confirm("Delete this city?")) return;
    await del({ data: { id } });
    invalidatePublic();
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <h1 className="font-display text-3xl">Cities</h1>
      <form onSubmit={onCreate} className="grid gap-3 sm:grid-cols-4 items-end rounded-2xl border border-border bg-card p-5">
        <label><span className="block text-xs text-muted-foreground mb-1.5">Name</span><input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={inp} /></label>
        <label><span className="block text-xs text-muted-foreground mb-1.5">Slug</span><input required pattern="[a-z0-9-]+" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} className={inp} /></label>
        <label><span className="block text-xs text-muted-foreground mb-1.5">Region</span><input value={draft.region} onChange={(e) => setDraft({ ...draft, region: e.target.value })} className={inp} /></label>
        <button className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm text-primary-foreground"><Plus className="size-4" /> Add</button>
      </form>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
            <tr><th className="text-left p-3">Name</th><th className="text-left p-3">Slug</th><th className="text-left p-3">Region</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((l: any) => (
              <tr key={l.id} className="border-b border-border/40 last:border-0">
                <td className="p-3 font-medium">{l.name}</td>
                <td className="p-3 text-muted-foreground">{l.slug}</td>
                <td className="p-3 text-muted-foreground">{l.region ?? "—"}</td>
                <td className="p-3 text-right"><button onClick={() => onDelete(l.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
              </tr>
            ))}
            {(!data || data.length === 0) && <tr><td colSpan={4} className="p-6 text-center text-muted-foreground text-sm">No cities yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
