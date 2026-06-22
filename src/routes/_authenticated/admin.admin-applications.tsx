import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Copy, Check, X, Trash2 } from "lucide-react";
import {
  adminListInvites,
  adminCreateInvite,
  adminDeleteInvite,
  adminListApplications,
  adminDecideApplication,
} from "@/lib/admin-access.functions";

export const Route = createFileRoute("/_authenticated/admin/admin-applications")({
  head: () => ({ meta: [{ title: "Admin applications — Socii" }] }),
  component: AdminAppsPage,
});

function AdminAppsPage() {
  const qc = useQueryClient();
  const invites = useQuery({ queryKey: ["admin-invites"], queryFn: () => adminListInvites() });
  const apps = useQuery({ queryKey: ["admin-applications"], queryFn: () => adminListApplications() });
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const createInvite = useMutation({
    mutationFn: (e: string) => adminCreateInvite({ data: { email: e } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-invites"] }); setEmail(""); },
  });
  const removeInvite = useMutation({
    mutationFn: (id: string) => adminDeleteInvite({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-invites"] }),
  });
  const decide = useMutation({
    mutationFn: (v: { id: string; decision: "approved" | "rejected" }) => adminDecideApplication({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-applications"] }),
  });

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-3xl">Admin applications</h1>
      <p className="mt-1 text-sm text-muted-foreground">Invite teammates, then approve or reject their admin requests.</p>

      <section className="mt-8">
        <h2 className="font-display text-xl">Invite a new admin</h2>
        <form
          onSubmit={(e) => { e.preventDefault(); if (email) createInvite.mutate(email.toLowerCase()); }}
          className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-4"
        >
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@example.com" className="flex-1 min-w-[220px] rounded-xl border border-input bg-background px-3 py-2 text-sm" />
          <button disabled={createInvite.isPending} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">Generate invite</button>
        </form>
        {createInvite.error && <p className="mt-2 text-xs text-destructive">{(createInvite.error as Error).message}</p>}

        <div className="mt-4 rounded-2xl border border-border overflow-hidden bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="p-3">Email</th><th className="p-3">Invite link</th><th className="p-3">Expires</th><th className="p-3">Status</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {(invites.data ?? []).map((inv: any) => {
                const link = `${origin}/auth?invite=${inv.token}`;
                const accepted = !!inv.accepted_at;
                return (
                  <tr key={inv.id} className="border-t border-border">
                    <td className="p-3">{inv.email}</td>
                    <td className="p-3">
                      <button
                        onClick={() => { navigator.clipboard.writeText(link); setCopied(inv.id); setTimeout(() => setCopied(null), 1500); }}
                        className="inline-flex items-center gap-1.5 text-xs text-primary hover:opacity-80"
                      >
                        {copied === inv.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                        {copied === inv.id ? "Copied" : "Copy link"}
                      </button>
                    </td>
                    <td className="p-3 text-muted-foreground text-xs">{new Date(inv.expires_at).toLocaleString()}</td>
                    <td className="p-3 text-xs">{accepted ? "Accepted" : "Pending"}</td>
                    <td className="p-3 text-right"><button onClick={() => removeInvite.mutate(inv.id)} className="text-destructive"><Trash2 className="size-4" /></button></td>
                  </tr>
                );
              })}
              {(!invites.data || invites.data.length === 0) && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No invites yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-xl">Applications</h2>
        <div className="mt-3 rounded-2xl border border-border overflow-hidden bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Submitted</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {(apps.data ?? []).map((a: any) => (
                <tr key={a.id} className="border-t border-border">
                  <td className="p-3 font-medium">{a.name}</td>
                  <td className="p-3 text-muted-foreground">{a.email}</td>
                  <td className="p-3 text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</td>
                  <td className="p-3 capitalize">{a.status}</td>
                  <td className="p-3 text-right">
                    {a.status === "pending" ? (
                      <div className="inline-flex items-center gap-2">
                        <button onClick={() => decide.mutate({ id: a.id, decision: "approved" })} className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs text-primary-foreground"><Check className="size-3.5" /> Approve</button>
                        <button onClick={() => decide.mutate({ id: a.id, decision: "rejected" })} className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs"><X className="size-3.5" /> Reject</button>
                      </div>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                </tr>
              ))}
              {(!apps.data || apps.data.length === 0) && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No applications yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
