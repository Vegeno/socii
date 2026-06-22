import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { Logo } from "@/components/socii/Logo";
import { submitAdminApplication } from "@/lib/admin-access.functions";

const search = z.object({ invite: fallback(z.string().optional(), undefined).optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: zodValidator(search),
  head: () => ({
    meta: [
      { title: "Sign in — Socii" },
      { name: "description", content: "Sign in or create your Socii account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const { invite } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">(invite ? "signup" : "signin");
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
        if (invite) {
          try {
            await submitAdminApplication({ data: { name, token: invite } });
            setInfo("Application submitted. An existing admin will review it shortly.");
          } catch (e: any) {
            setError(e.message ?? "Account created but invite could not be processed.");
          }
        } else {
          nav({ to: "/admin" });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (invite) {
          try {
            await submitAdminApplication({ data: { name: name || email, token: invite } });
            setInfo("Application submitted. An existing admin will review it shortly.");
          } catch (e: any) {
            setError(e.message ?? "Signed in but invite could not be processed.");
          }
        } else {
          nav({ to: "/admin" });
        }
      }
    } catch (e: any) {
      setError(e.message ?? "Authentication failed");
    } finally {
      setLoading(false);
    }
  }


  async function onGoogle() {
    setError(null);
    try {
      const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/admin" });
      if (r.error) { setError("Could not start Google sign-in"); return; }
      if (r.redirected) return;
      nav({ to: "/admin" });
    } catch (e: any) {
      setError(e?.message ?? "Could not sign in with Google");
    }
  }

  return (
    <SiteLayout>
      <section className="container-socii py-20 md:py-28 max-w-md">
        <div className="flex justify-center mb-6">
          <Logo className="h-16 w-16" />
        </div>
        <h1 className="font-display text-3xl md:text-4xl text-center">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-2 text-center text-muted-foreground text-sm">{invite ? "You've been invited to join Socii as an admin. Sign up or sign in to submit your application." : "Sign in to manage Socii."}</p>

        <button onClick={onGoogle} className="mt-8 w-full rounded-full border border-border bg-card px-5 py-3 text-sm font-medium hover:border-primary/40 transition flex items-center justify-center gap-3">
          <svg className="size-4" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5c-6.4 0-11.5-5.1-11.5-11.5S17.6 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.3 29 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.3-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16.1 19 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.3 29 4.5 24 4.5 16.3 4.5 9.7 8.9 6.3 14.7z"/><path fill="#4CAF50" d="M24 43.5c5 0 9.5-1.7 13-4.6l-6-5.1c-2 1.4-4.5 2.2-7 2.2-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.5 39.1 16.2 43.5 24 43.5z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.4l6 5.1c-.4.4 6.7-4.9 6.7-14.5 0-1.2-.1-2.4-.4-3.5z"/></svg>
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="flex-1 h-px bg-border" /> or <span className="flex-1 h-px bg-border" /></div>

        <form onSubmit={onSubmit} className="space-y-3">
          {mode === "signup" && (
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40" />
          )}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40" />
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 chars)" className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40" />
          {error && <p className="text-xs text-destructive">{error}</p>}
          {info && <p className="text-xs text-primary">{info}</p>}
          <button disabled={loading} className="w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90 transition disabled:opacity-50">
            {loading ? "…" : mode === "signin" ? (invite ? "Sign in & apply" : "Sign in") : (invite ? "Create account & apply" : "Create account")}
          </button>
        </form>


        <p className="mt-6 text-center text-xs text-muted-foreground">
          {mode === "signin" ? "New here?" : "Have an account?"}{" "}
          <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="text-primary font-medium">
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">← Back to Socii</Link>
        </p>
      </section>
    </SiteLayout>
  );
}
