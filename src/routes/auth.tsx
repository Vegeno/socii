import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { Logo } from "@/components/socii/Logo";
import { submitAdminApplication } from "@/lib/admin-access.functions";

const search = z.object({ invite: fallback(z.string().optional(), undefined).optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: zodValidator(search),
  head: () => ({
    meta: [
      { title: "Admin sign in — Socii" },
      { name: "description", content: "Admin sign in for Socii." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const { invite } = Route.useSearch();
  // Invite-only signup — everyone else is sign-in only.
  const mode: "signin" | "signup" = invite ? "signup" : "signin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      if (invite) {
        submitAdminApplication({ data: { name: data.user.user_metadata?.full_name ?? data.user.email ?? "Applicant", token: invite } })
          .then(() => nav({ to: "/admin" }))
          .catch((e: any) => setError(e.message ?? "Could not submit application"));
        return;
      }
      nav({ to: "/admin" });
    });
  }, [invite]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setInfo(null); setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: name } },
        });
        if (error) throw error;
        try {
          await submitAdminApplication({ data: { name, token: invite! } });
          setInfo("Application submitted. An existing admin will review it shortly.");
        } catch (e: any) {
          setError(e.message ?? "Account created but invite could not be processed.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        nav({ to: "/admin" });
      }
    } catch (e: any) {
      setError(e.message ?? "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteLayout>
      <section className="container-socii py-20 md:py-28 max-w-md">
        <div className="flex justify-center mb-6">
          <Logo className="h-16 w-16" />
        </div>
        <h1 className="font-display text-3xl md:text-4xl text-center">
          {mode === "signup" ? "Complete your admin application" : "Admin sign in"}
        </h1>
        <p className="mt-2 text-center text-muted-foreground text-sm">
          {invite
            ? "You've been invited to join Socii as an admin. Create your account to submit your application."
            : "Socii is invite-only. Only approved administrators can sign in."}
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-3">
          {mode === "signup" && (
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40" />
          )}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40" />
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 chars)" className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40" />
          {error && <p className="text-xs text-destructive">{error}</p>}
          {info && <p className="text-xs text-primary">{info}</p>}
          <button disabled={loading} className="w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90 transition disabled:opacity-50">
            {loading ? "…" : mode === "signup" ? "Create account & apply" : "Sign in"}
          </button>
        </form>

        {!invite && (
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Need admin access? Ask an existing administrator to send you an invite link.
          </p>
        )}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">← Back to Socii</Link>
        </p>
      </section>
    </SiteLayout>
  );
}
