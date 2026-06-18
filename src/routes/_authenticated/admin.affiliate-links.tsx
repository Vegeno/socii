import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Trash2, ExternalLink } from "lucide-react";
import { adminListAffiliateLinks, adminDeleteLink } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/affiliate-links")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-affiliate-links"], queryFn: () => adminListAffiliateLinks() });
  const del = useServerFn(adminDeleteLink);
  const [busy, setBusy] = useState<string | null>(null);

  async function onDelete(id: string) {
    if (!confirm("Delete this affiliate link?")) return;
    setBusy(id);
    try { await del({ data: { id } }); qc.invalidateQueries({ queryKey: ["admin-affiliate-links"] }); }
    finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Affiliate links</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage outbound affiliate URLs per product or service. Add links from inside a product or service editor.</p>
      </div>
      {isLoading ? <p className="text-muted-foreground">Loading…</p> : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
              <tr>
                <th className="text-left p-4">Listing</th>
                <th className="text-left p-4">Network</th>
                <th className="text-left p-4">Label</th>
                <th className="text-left p-4">URL</th>
                <th className="text-left p-4">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {(data ?? []).map((l: any) => {
                const editTo = l.listing_type === "product" ? "/admin/products/$id" : "/admin/services/$id";
                const editId = l.product_id ?? l.service_id;
                const name = l.products?.name ?? l.services?.name ?? "—";
                return (
                  <tr key={l.id} className="border-b border-border/40 last:border-0">
                    <td className="p-4">
                      {editId ? (
                        <Link to={editTo} params={{ id: editId }} className="font-medium hover:text-primary">{name}</Link>
                      ) : <span>{name}</span>}
                      <p className="text-xs text-muted-foreground capitalize">{l.listing_type}</p>
                    </td>
                    <td className="p-4 capitalize">{l.network}</td>
                    <td className="p-4 text-muted-foreground">{l.label ?? "—"}</td>
                    <td className="p-4 max-w-xs truncate"><a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">{l.url}<ExternalLink className="size-3" /></a></td>
                    <td className="p-4"><span className={"chip " + (l.is_active ? "" : "opacity-50")}>{l.is_active ? "Active" : "Off"}</span></td>
                    <td className="p-4 text-right"><button onClick={() => onDelete(l.id)} disabled={busy === l.id} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
                  </tr>
                );
              })}
              {(!data || data.length === 0) && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground text-sm">No affiliate links yet. Open a product or service to add one.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
