import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2 } from "lucide-react";
import { adminListServices, adminDeleteService } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/services")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-services"], queryFn: () => adminListServices() });
  const del = useServerFn(adminDeleteService);
  const [busy, setBusy] = useState<string | null>(null);

  async function onDelete(id: string) {
    if (!confirm("Delete this service?")) return;
    setBusy(id);
    try { await del({ data: { id } }); qc.invalidateQueries({ queryKey: ["admin-services"] }); }
    finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div><h1 className="font-display text-3xl">Services</h1><p className="text-sm text-muted-foreground mt-1">Hotels, restaurants, salons and more.</p></div>
        <Link to="/admin/services/$id" params={{ id: "new" }} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"><Plus className="size-4" /> New service</Link>
      </div>
      {isLoading ? <p className="text-muted-foreground">Loading…</p> : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
              <tr><th className="text-left p-4">Name</th><th className="text-left p-4">City</th><th className="text-left p-4">Category</th><th className="text-left p-4">Status</th><th className="p-4"></th></tr>
            </thead>
            <tbody>
              {(data ?? []).map((s: any) => (
                <tr key={s.id} className="border-b border-border/40 last:border-0">
                  <td className="p-4"><Link to="/admin/services/$id" params={{ id: s.id }} className="font-medium hover:text-primary">{s.name}</Link></td>
                  <td className="p-4 text-muted-foreground">{s.locations?.name ?? "—"}</td>
                  <td className="p-4 text-muted-foreground">{s.categories?.name ?? "—"}</td>
                  <td className="p-4"><span className={"chip " + (s.is_published ? "" : "opacity-50")}>{s.is_published ? "Live" : "Draft"}{s.is_featured ? " · Featured" : ""}</span></td>
                  <td className="p-4 text-right"><button onClick={() => onDelete(s.id)} disabled={busy === s.id} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
                </tr>
              ))}
              {(!data || data.length === 0) && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-sm">No services yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
