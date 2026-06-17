import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutDashboard, Package, Building2, Tags, MapPin, Megaphone, BarChart3, LogOut, Moon, Sun } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useTheme } from "@/lib/theme";
import { Logo } from "@/components/socii/Logo";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/services", label: "Services", icon: Building2 },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/locations", label: "Cities", icon: MapPin },
  { to: "/admin/promotions", label: "Promotions", icon: Megaphone },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

function AdminLayout() {
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { theme, toggle } = useTheme();
  const [email, setEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { navigate({ to: "/auth" }); return; }
      setEmail(u.user.email ?? null);
      const { data } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" as any });
      setIsAdmin(Boolean(data));
    })();
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-2xl">Admin access required</h1>
          <p className="mt-2 text-muted-foreground text-sm">You're signed in as {email}, but this account doesn't have admin permissions.</p>
          <button onClick={signOut} className="mt-6 rounded-full border border-border px-5 py-2.5 text-sm">Sign out</button>
        </div>
      </div>
    );
  }

  if (isAdmin === null) {
    return <div className="min-h-screen grid place-items-center text-sm text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:flex lg:flex-col">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2">
            <Logo className="h-9 w-9" />
            <span className="font-display text-xl">Socii</span>
          </Link>
          <p className="mt-1 text-xs text-muted-foreground">Admin</p>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {nav.map((n) => {
            const Icon = n.icon;
            const active = n.exact ? path === n.to : path.startsWith(n.to);
            return (
              <Link key={n.to} to={n.to} className={(active ? "bg-primary-soft text-primary " : "text-muted-foreground hover:text-foreground ") + "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition"}>
                <Icon className="size-4" /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border space-y-2">
          <button onClick={toggle} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground">
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />} {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:text-destructive">
            <LogOut className="size-4" /> Sign out
          </button>
          <p className="px-3 pt-2 text-xs text-muted-foreground truncate">{email}</p>
        </div>
      </aside>
      <div className="lg:ml-64">
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between border-b border-border bg-card px-4 py-3">
          <Link to="/admin" className="flex items-center gap-2">
            <Logo className="h-8 w-8" />
            <span className="font-display text-lg">Admin</span>
          </Link>
          <button onClick={signOut} className="text-xs text-muted-foreground"><LogOut className="size-4" /></button>
        </header>
        <main className="p-6 md:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
