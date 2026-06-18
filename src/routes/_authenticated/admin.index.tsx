import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Package, Building2, MousePointerClick, Eye, Mail, Users, Tags, MapPin, Link2, Megaphone, ImageIcon, BarChart3, ArrowRight, Plus } from "lucide-react";
import { adminGetOverview } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["admin-overview"], queryFn: () => adminGetOverview() });
  if (isLoading || !data) return <p className="text-muted-foreground">Loading…</p>;
  const c = data.counts;
  const stats = [
    { icon: Package, label: "Products", value: c.products, to: "/admin/products" as const },
    { icon: Building2, label: "Services", value: c.services, to: "/admin/services" as const },
    { icon: Tags, label: "Categories", value: c.categories, to: "/admin/categories" as const },
    { icon: MapPin, label: "Cities", value: c.locations, to: "/admin/locations" as const },
    { icon: Eye, label: "Total views", value: c.views, to: "/admin/analytics" as const },
    { icon: MousePointerClick, label: "Affiliate clicks", value: c.clicks, to: "/admin/analytics" as const },
    { icon: Mail, label: "Messages", value: c.contacts, to: "/admin/contact-messages" as const },
    { icon: Users, label: "Subscribers", value: c.subscribers, to: "/admin/newsletter" as const },
  ];
  const quick = [
    { icon: Plus, label: "Add product", to: "/admin/products/$id" as const, params: { id: "new" }, accent: true },
    { icon: Plus, label: "Add service", to: "/admin/services/$id" as const, params: { id: "new" }, accent: true },
    { icon: Tags, label: "Manage categories", to: "/admin/categories" as const },
    { icon: MapPin, label: "Manage cities", to: "/admin/locations" as const },
    { icon: Link2, label: "Affiliate links", to: "/admin/affiliate-links" as const },
    { icon: Megaphone, label: "Promotions", to: "/admin/promotions" as const },
    { icon: ImageIcon, label: "Media library", to: "/admin/media" as const },
    { icon: BarChart3, label: "Analytics", to: "/admin/analytics" as const },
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
            <Link key={s.label} to={s.to} className="group rounded-2xl border border-border bg-card p-5 transition hover:border-primary/40 hover:shadow-soft">
              <div className="flex items-center justify-between text-muted-foreground">
                <Icon className="size-4" />
                <span className="text-xs">{s.label}</span>
              </div>
              <p className="mt-3 font-display text-3xl">{s.value.toLocaleString()}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-primary opacity-0 transition group-hover:opacity-100">Open <ArrowRight className="size-3" /></p>
            </Link>
          );
        })}
      </div>

      <div>
        <h2 className="font-display text-xl mb-4">Quick actions</h2>
        <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
          {quick.map((q) => {
            const Icon = q.icon;
            const cls = q.accent
              ? "bg-primary text-primary-foreground hover:opacity-90"
              : "bg-card border border-border hover:border-primary/40";
            return (
              <Link key={q.label} to={q.to} params={(q as any).params} className={cls + " flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition"}>
                <Icon className="size-4" /> {q.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl">Recent affiliate clicks</h2>
          <Link to="/admin/analytics" className="text-xs text-primary inline-flex items-center gap-1">View analytics <ArrowRight className="size-3" /></Link>
        </div>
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
