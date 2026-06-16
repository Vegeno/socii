import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { adminGetOverview } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/analytics")({ component: Page });

function Page() {
  const { data, isLoading } = useQuery({ queryKey: ["admin-analytics"], queryFn: () => adminGetOverview() });
  if (isLoading || !data) return <p className="text-muted-foreground">Loading…</p>;
  const c = data.counts;
  return (
    <div className="space-y-8 max-w-4xl">
      <div><h1 className="font-display text-3xl">Analytics</h1><p className="mt-1 text-sm text-muted-foreground">Phase 1 snapshot. Detailed dashboards coming next.</p></div>
      <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
        <Stat label="Total views" value={c.views} />
        <Stat label="Affiliate clicks" value={c.clicks} />
        <Stat label="Contact messages" value={c.contacts} />
        <Stat label="Newsletter subscribers" value={c.subscribers} />
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-xl mb-4">Recent clicks</h2>
        <table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground border-b border-border">
            <tr><th className="text-left py-2">When</th><th className="text-left py-2">Type</th><th className="text-left py-2">Device</th><th className="text-left py-2">OS</th><th className="text-left py-2">Browser</th></tr>
          </thead>
          <tbody>
            {data.recentClicks.map((c: any) => (
              <tr key={c.id} className="border-b border-border/40 last:border-0">
                <td className="py-2 text-muted-foreground">{new Date(c.created_at).toLocaleString()}</td>
                <td className="py-2 capitalize">{c.listing_type}</td>
                <td className="py-2 text-muted-foreground capitalize">{c.device ?? "—"}</td>
                <td className="py-2 text-muted-foreground">{c.os ?? "—"}</td>
                <td className="py-2 text-muted-foreground">{c.browser ?? "—"}</td>
              </tr>
            ))}
            {data.recentClicks.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-muted-foreground text-sm">No clicks yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl">{value.toLocaleString()}</p>
    </div>
  );
}
