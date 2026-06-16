import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { adminListPromotions, adminSavePromotion, adminDeletePromotion } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/promotions")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-promotions"], queryFn: () => adminListPromotions() });
  const save = useServerFn(adminSavePromotion);
  const del = useServerFn(adminDeletePromotion);
  const [busy, setBusy] = useState<string | null>(null);

  async function toggle(p: any) {
    setBusy(p.id);
    try { await save({ data: { ...p, is_active: !p.is_active } as any }); qc.invalidateQueries({ queryKey: ["admin-promotions"] }); }
    finally { setBusy(null); }
  }
  async function onDelete(id: string) {
    if (!confirm("Delete this promotion?")) return;
    await del({ data: { id } });
    qc.invalidateQueries({ queryKey: ["admin-promotions"] });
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
      <div><h1 className="font-display text-3xl">Promotions</h1><p className="mt-1 text-sm text-muted-foreground">Promotions automatically activate and expire based on their dates.</p></div>
      <p className="text-xs text-muted-foreground">To create promotions, edit a product or service from its admin page (coming in next iteration), or add directly via the database.</p>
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
