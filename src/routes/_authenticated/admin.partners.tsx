import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { adminListPartners, adminSavePartner, adminDeletePartner } from "@/lib/partners.functions";

export const Route = createFileRoute("/_authenticated/admin/partners")({
  head: () => ({ meta: [{ title: "Partners — Socii Admin" }] }),
  component: PartnersPage,
});

function PartnersPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-partners"], queryFn: () => adminListPartners() });
  const [draft, setDraft] = useState({ name: "", logo_url: "", link_url: "", sort_order: 0, active: true });

  const save = useMutation({
    mutationFn: (payload: any) => adminSavePartner({ data: payload }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-partners"] });
      qc.invalidateQueries({ queryKey: ["partners-active"] });
      setDraft({ name: "", logo_url: "", link_url: "", sort_order: 0, active: true });
    },
  });
  const del = useMutation({
    mutationFn: (id: string) => adminDeletePartner({ data: { id } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-partners"] });
      qc.invalidateQueries({ queryKey: ["partners-active"] });
    },
  });

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl">Partners</h1>
      <p className="mt-1 text-sm text-muted-foreground">Sponsors and supporters shown in the homepage marquee.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate({
            ...draft,
            logo_url: draft.logo_url || null,
            link_url: draft.link_url || null,
            sort_order: Number(draft.sort_order) || 0,
          });
        }}
        className="mt-6 rounded-2xl border border-border bg-card p-5 grid gap-3 sm:grid-cols-2"
      >
        <input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Partner name" className="rounded-xl border border-input bg-background px-3 py-2 text-sm" />
        <input value={draft.logo_url} onChange={(e) => setDraft({ ...draft, logo_url: e.target.value })} placeholder="Logo URL (https://...)" className="rounded-xl border border-input bg-background px-3 py-2 text-sm" />
        <input value={draft.link_url} onChange={(e) => setDraft({ ...draft, link_url: e.target.value })} placeholder="Link URL (optional)" className="rounded-xl border border-input bg-background px-3 py-2 text-sm" />
        <input type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} placeholder="Sort order" className="rounded-xl border border-input bg-background px-3 py-2 text-sm" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Active</label>
        <button disabled={save.isPending} className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
          <Plus className="size-4" /> Add partner
        </button>
        {save.error && <p className="sm:col-span-2 text-xs text-destructive">{(save.error as Error).message}</p>}
      </form>

      <div className="mt-8 rounded-2xl border border-border overflow-hidden bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="p-3">Name</th><th className="p-3">Link</th><th className="p-3">Order</th><th className="p-3">Active</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((p: any) => (
              <tr key={p.id} className="border-t border-border">
                <td className="p-3 font-medium">
                  <div className="flex items-center gap-3">
                    {p.logo_url && <img src={p.logo_url} alt="" className="h-6 w-auto" />}
                    {p.name}
                  </div>
                </td>
                <td className="p-3 text-muted-foreground truncate max-w-[200px]">{p.link_url || "—"}</td>
                <td className="p-3">{p.sort_order}</td>
                <td className="p-3">{p.active ? "Yes" : "No"}</td>
                <td className="p-3 text-right">
                  <button onClick={() => del.mutate(p.id)} aria-label="Delete" className="text-destructive hover:opacity-80"><Trash2 className="size-4" /></button>
                </td>
              </tr>
            ))}
            {(!data || data.length === 0) && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No partners yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
