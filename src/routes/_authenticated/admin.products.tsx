import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2 } from "lucide-react";
import { adminListProducts, adminDeleteProduct } from "@/lib/admin.functions";
import { formatNaira } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/products")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-products"], queryFn: () => adminListProducts() });
  const del = useServerFn(adminDeleteProduct);
  const [busy, setBusy] = useState<string | null>(null);

  async function onDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    setBusy(id);
    try { await del({ data: { id } }); qc.invalidateQueries({ queryKey: ["admin-products"] }); }
    finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div><h1 className="font-display text-3xl">Products</h1><p className="text-sm text-muted-foreground mt-1">Manage products and affiliate links.</p></div>
        <Link to="/admin/products/$id" params={{ id: "new" }} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"><Plus className="size-4" /> New product</Link>
      </div>
      {isLoading ? <p className="text-muted-foreground">Loading…</p> : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground border-b border-border bg-muted/30">
              <tr><th className="text-left p-4">Name</th><th className="text-left p-4">Price</th><th className="text-left p-4">Category</th><th className="text-left p-4">Status</th><th className="p-4"></th></tr>
            </thead>
            <tbody>
              {(data ?? []).map((p: any) => (
                <tr key={p.id} className="border-b border-border/40 last:border-0">
                  <td className="p-4"><Link to="/admin/products/$id" params={{ id: p.id }} className="font-medium hover:text-primary">{p.name}</Link></td>
                  <td className="p-4 text-muted-foreground">{p.price ? formatNaira(p.price, p.currency) : "—"}</td>
                  <td className="p-4 text-muted-foreground">{p.categories?.name ?? "—"}</td>
                  <td className="p-4"><span className={"chip " + (p.is_published ? "" : "opacity-50")}>{p.is_published ? "Live" : "Draft"}{p.is_featured ? " · Featured" : ""}</span></td>
                  <td className="p-4 text-right"><button onClick={() => onDelete(p.id)} disabled={busy === p.id} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></td>
                </tr>
              ))}
              {(!data || data.length === 0) && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-sm">No products yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
