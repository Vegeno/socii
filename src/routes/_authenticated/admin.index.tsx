import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Package, Building2, MousePointerClick, Eye, Mail, Users, Tags, MapPin } from "lucide-react";
import { adminGetOverview } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["admin-overview"], queryFn: () => adminGetOverview() });
  if (isLoading || !data) return <p className="text-muted-foreground">Loading…</p>;
  const c = data.counts;
  const stats = [
    { icon: Package, label: "Products", value: c.products },
    { icon: Building2, label: "Services", value: c.services },
    { icon: Tags, label: "Categories", value: c.categories },
    { icon: MapPin, label: "Cities", value: c.locations },
    { icon: Eye, label: "Total views", value: c.views },
    { icon: MousePointerClick, label: "Affiliate clicks", value: c.clicks },
    { icon: Mail, label: "Messages", value: c.contacts },
    { icon: Users, label: "Subscribers", value: c.subscribers },
  ];
  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Welcome back</h1>
        <p className="mt-2 text-muted-foreground text-sm">Here's how Socii is doing today.</p>
      </div>
      <div className="grid gap-5 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between text-muted-foreground">
                <Icon className="size-4" />
                <span className="text-xs">{s.label}</span>
              </div>
              <p className="mt-3 font-display text-3xl">{s.value.toLocaleString()}</p>
            </div>
          );
        })}
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-xl mb-4">Recent affiliate clicks</h2>
        {data.recentClicks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No clicks yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground border-b border-border">
              <tr><th className="text-left py-2">When</th><th className="text-left py-2">Type</th><th className="text-left py-2">Device</th><th className="text-left py-2">Browser</th></tr>
            </thead>
            <tbody>
              {data.recentClicks.map((c: any) => (
                <tr key={c.id} className="border-b border-border/40">
                  <td className="py-2.5 text-muted-foreground">{new Date(c.created_at).toLocaleString()}</td>
                  <td className="py-2.5 capitalize">{c.listing_type}</td>
                  <td className="py-2.5 text-muted-foreground capitalize">{c.device ?? "—"}</td>
                  <td className="py-2.5 text-muted-foreground">{c.browser ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
