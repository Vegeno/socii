import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const KEY = "socii-splash-shown";

export function SplashScreen() {
  const [phase, setPhase] = useState<"hidden" | "show" | "leaving">("hidden");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try { if (sessionStorage.getItem(KEY)) return; } catch { /* ignore */ }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    setPhase("show");
    try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
    const hold = reduced ? 600 : 3800;
    const t1 = setTimeout(() => setPhase("leaving"), hold);
    const t2 = setTimeout(() => setPhase("hidden"), hold + (reduced ? 200 : 900));
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === "hidden") return null;

  // 30 floating "Socii" words at deterministic positions
  const words = Array.from({ length: 30 }, (_, i) => {
    const top = (i * 13 + 7) % 95;
    const left = (i * 23 + 11) % 95;
    const size = 14 + ((i * 7) % 24);
    const delay = (i % 10) * 0.18;
    return { top, left, size, delay, i };
  });

  return (
    <div
      aria-hidden
      className={
        "fixed inset-0 z-[100] grid place-items-center bg-[oklch(0.22_0.08_305)] overflow-hidden " +
        (phase === "leaving"
          ? "animate-[socii-bounce-out_900ms_cubic-bezier(0.5,-0.2,0.4,1)_forwards]"
          : "animate-[socii-splash-in_500ms_ease-out_both]")
      }
    >
      <div className="absolute inset-0 pointer-events-none">
        {words.map((w) => (
          <span
            key={w.i}
            style={{
              top: `${w.top}%`,
              left: `${w.left}%`,
              fontSize: `${w.size}px`,
              animationDelay: `${w.delay}s`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 font-display font-semibold text-[oklch(0.98_0.02_85)]/15 dark:text-white/15 tracking-tight select-none animate-[socii-float_5s_ease-in-out_infinite]"
          >
            Socii
          </span>
        ))}
      </div>
      <div className="relative z-10 flex flex-col items-center">
        <Logo className="h-24 w-24 drop-shadow-[0_0_30px_rgba(255,255,255,0.35)]" />
        <p className="mt-5 font-display text-3xl text-white tracking-tight">Socii</p>
        <p className="mt-1 text-xs uppercase tracking-[0.32em] text-white/70">Discover the best</p>
      </div>
      <style>{`
        @keyframes socii-splash-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes socii-bounce-out {
          0% { transform: translateY(0); opacity: 1; }
          25% { transform: translateY(20px); }
          100% { transform: translateY(-120vh); opacity: 0; }
        }
        @keyframes socii-float {
          0%, 100% { transform: translate(-50%, -50%); opacity: 0.35; }
          50% { transform: translate(-50%, calc(-50% - 14px)); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}
