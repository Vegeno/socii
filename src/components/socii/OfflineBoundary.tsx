import { useEffect, useState } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { Logo } from "./Logo";
import type { ReactNode } from "react";

export function OfflineBoundary({ children }: { children: ReactNode }) {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  if (online) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[oklch(0.22_0.08_305)] text-white px-6">
      <div className="max-w-md text-center">
        <Logo className="mx-auto h-20 w-20 mb-6" />
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs uppercase tracking-widest">
          <WifiOff className="size-3.5" /> Offline
        </div>
        <h1 className="mt-5 font-display text-3xl">You're offline</h1>
        <p className="mt-2 text-white/80 text-sm">Reconnect to continue exploring Socii. Your last visited pages may still be readable in the background.</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold text-gold-foreground px-5 py-2.5 text-sm font-medium hover:opacity-90 transition"
        >
          <RefreshCw className="size-4" /> Try again
        </button>
      </div>
    </div>
  );
}
