import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Trash2, Download } from "lucide-react";
import { adminListSubscribers, adminDeleteSubscriber } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/newsletter")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-subscribers"], queryFn: () => adminListSubscribers() });
  const del = useServerFn(adminDeleteSubscriber);
  const [busy, setBusy] = useState<string | null>(null);

  async function onDelete(id: string) {
    if (!confirm("Remove this subscriber?")) return;
    setBusy(id);
    try { await del({ data: { id } }); qc.invalidateQueries({ queryKey: ["admin-subscribers"] }); }
    finally { setBusy(null); }
  }

  function exportCsv() {
    const rows = (data ?? []) as any[];
    const csv = "email,joined_at\n" + rows.map((r) => `${r.email},${r.created_at}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `socii-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Newsletter subscribers</h1>
          <p className="text-sm text-muted-foreground mt-1">{(data ?? []).length} {(data ?? []).length === 1 ? "subscriber" : "subscribers"} so far.</p>
        </div>
        <button onClick={exportCsv} disabled={!data || data.length === 0} className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm hover:border-primary/40 disabled:opacity-50">
          <Download className="size-4" /> Export CSV
        </button>
      </div>
      {isLoading ? <p className="text-muted-foreground">Loading…</p> : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
              <tr><th className="text-left p-4">Email</th><th className="text-left p-4">Joined</th><th className="p-4"></th></tr>
            </thead>
            <tbody>
              {(data ?? []).map((s: any) => (
                <tr key={s.id} className="border-b border-border/40 last:border-0">
                  <td className="p-4 font-medium">{s.email}</td>
                  <td className="p-4 text-muted-foreground">{new Date(s.created_at).toLocaleString()}</td>
                  <td className="p-4 text-right"><button onClick={() => onDelete(s.id)} disabled={busy === s.id} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
                </tr>
              ))}
              {(!data || data.length === 0) && <tr><td colSpan={3} className="p-8 text-center text-muted-foreground text-sm">No subscribers yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
