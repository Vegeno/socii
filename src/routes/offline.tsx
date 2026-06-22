import { createFileRoute, Link } from "@tanstack/react-router";
import { WifiOff, RefreshCw } from "lucide-react";
import { Logo } from "@/components/socii/Logo";

export const Route = createFileRoute("/offline")({
  head: () => ({ meta: [{ title: "Offline — Socii" }, { name: "robots", content: "noindex" }] }),
  component: OfflinePage,
});

function OfflinePage() {
  return (
    <div className="min-h-screen grid place-items-center bg-[oklch(0.22_0.08_305)] text-white px-6">
      <div className="max-w-md text-center">
        <Logo className="mx-auto h-20 w-20 mb-6" />
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs uppercase tracking-widest">
          <WifiOff className="size-3.5" /> Offline
        </div>
        <h1 className="mt-5 font-display text-3xl">You're offline</h1>
        <p className="mt-2 text-white/80 text-sm">Reconnect to continue exploring Socii.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => window.location.reload()} className="inline-flex items-center gap-2 rounded-full bg-gold text-gold-foreground px-5 py-2.5 text-sm font-medium hover:opacity-90 transition">
            <RefreshCw className="size-4" /> Try again
          </button>
          <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium hover:bg-white/10 transition">Go home</Link>
        </div>
      </div>
    </div>
  );
}
