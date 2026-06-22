import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { adminListPasswordResetRequests, adminDecidePasswordReset, submitPasswordResetRequest } from "@/lib/admin-access.functions";

export const Route = createFileRoute("/_authenticated/admin/password-resets")({
  head: () => ({ meta: [{ title: "Admin password resets — Socii" }] }),
  component: PasswordResetsPage,
});

function PasswordResetsPage() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin-resets"], queryFn: () => adminListPasswordResetRequests() });
  const [reason, setReason] = useState("");
  const [passwords, setPasswords] = useState<Record<string, string>>({});

  const request = useMutation({
    mutationFn: () => submitPasswordResetRequest({ data: { reason } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-resets"] }); setReason(""); },
  });
  const decide = useMutation({
    mutationFn: (v: { id: string; decision: "approved" | "rejected"; new_password?: string }) =>
      adminDecidePasswordReset({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-resets"] }),
  });

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-3xl">Password reset requests</h1>
      <p className="mt-1 text-sm text-muted-foreground">Admins request a reset, another admin must approve and supply the new password.</p>

      <section className="mt-8 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg">Request a reset for yourself</h2>
        <form onSubmit={(e) => { e.preventDefault(); request.mutate(); }} className="mt-3 flex flex-wrap items-center gap-2">
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" className="flex-1 min-w-[240px] rounded-xl border border-input bg-background px-3 py-2 text-sm" />
          <button disabled={request.isPending} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">Submit request</button>
        </form>
        {request.error && <p className="mt-2 text-xs text-destructive">{(request.error as Error).message}</p>}
      </section>

      <section className="mt-8 rounded-2xl border border-border overflow-hidden bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="p-3">Email</th><th className="p-3">Reason</th><th className="p-3">Submitted</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody>
            {(list.data ?? []).map((r: any) => (
              <tr key={r.id} className="border-t border-border align-top">
                <td className="p-3">{r.email}</td>
                <td className="p-3 text-muted-foreground">{r.reason || "—"}</td>
                <td className="p-3 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</td>
                <td className="p-3 capitalize">{r.status}</td>
                <td className="p-3 text-right">
                  {r.status === "pending" ? (
                    <div className="inline-flex flex-col items-end gap-2">
                      <input
                        type="password"
                        placeholder="New password (min 8)"
                        value={passwords[r.id] ?? ""}
                        onChange={(e) => setPasswords({ ...passwords, [r.id]: e.target.value })}
                        className="rounded-xl border border-input bg-background px-3 py-1.5 text-xs"
                      />
                      <div className="inline-flex items-center gap-2">
                        <button
                          disabled={!(passwords[r.id]?.length >= 8)}
                          onClick={() => decide.mutate({ id: r.id, decision: "approved", new_password: passwords[r.id] })}
                          className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs text-primary-foreground disabled:opacity-50"
                        >
                          <Check className="size-3.5" /> Approve & set
                        </button>
                        <button onClick={() => decide.mutate({ id: r.id, decision: "rejected" })} className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs"><X className="size-3.5" /> Reject</button>
                      </div>
                    </div>
                  ) : <span className="text-xs text-muted-foreground">—</span>}
                </td>
              </tr>
            ))}
            {(!list.data || list.data.length === 0) && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No requests yet.</td></tr>}
          </tbody>
        </table>
      </section>
    </div>
  );
}
