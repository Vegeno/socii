import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Trash2, Mail, Phone } from "lucide-react";
import { adminListContactMessages, adminDeleteContactMessage } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/contact-messages")({ component: Page });

function Page() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin-contact-messages"], queryFn: () => adminListContactMessages() });
  const del = useServerFn(adminDeleteContactMessage);
  const [busy, setBusy] = useState<string | null>(null);

  async function onDelete(id: string) {
    if (!confirm("Delete this message?")) return;
    setBusy(id);
    try { await del({ data: { id } }); qc.invalidateQueries({ queryKey: ["admin-contact-messages"] }); }
    finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Contact messages</h1>
        <p className="text-sm text-muted-foreground mt-1">Messages from the public contact form.</p>
      </div>
      {isLoading ? <p className="text-muted-foreground">Loading…</p> : (
        <div className="space-y-3">
          {(data ?? []).map((m: any) => (
            <article key={m.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</p>
                </div>
                <button onClick={() => onDelete(m.id)} disabled={busy === m.id} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 hover:text-foreground"><Mail className="size-3.5" /> {m.email}</a>
                {m.phone && <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1.5 hover:text-foreground"><Phone className="size-3.5" /> {m.phone}</a>}
              </div>
              {m.subject && <p className="mt-3 text-sm font-medium">{m.subject}</p>}
              <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{m.message}</p>
            </article>
          ))}
          {(!data || data.length === 0) && (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No messages yet.</div>
          )}
        </div>
      )}
    </div>
  );
}
