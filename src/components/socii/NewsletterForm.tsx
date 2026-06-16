import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { subscribeNewsletter } from "@/lib/tracking.functions";

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const subscribe = useServerFn(subscribeNewsletter);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setStatus("loading");
    try {
      const r = await subscribe({ data: { email } });
      setStatus(r.ok ? "ok" : "err");
      if (r.ok) setEmail("");
    } catch {
      setStatus("err");
    }
  }

  const inputCls = dark
    ? "flex-1 rounded-full bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none border border-white/15 focus:border-white/40"
    : "flex-1 rounded-full bg-background px-4 py-2.5 text-sm outline-none border border-border focus:border-primary/40";
  const btnCls = dark
    ? "rounded-full bg-gold px-4 py-2.5 text-sm font-medium text-gold-foreground hover:opacity-90 transition"
    : "rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition";

  return (
    <form onSubmit={onSubmit} className="flex gap-2 max-w-sm">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@email.com"
        className={inputCls}
        aria-label="Email address"
      />
      <button type="submit" disabled={status === "loading"} className={btnCls}>
        {status === "loading" ? "…" : status === "ok" ? "Done" : "Join"}
      </button>
    </form>
  );
}
