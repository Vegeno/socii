import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const KEY = "socii-splash-shown";

// Read sync so first paint is already the splash (no fade-in flicker).
function initialPhase(): "show" | "hidden" {
  if (typeof window === "undefined") return "show";
  try { if (sessionStorage.getItem(KEY)) return "hidden"; } catch {}
  return "show";
}

export function SplashScreen() {
  const [phase, setPhase] = useState<"show" | "leaving" | "hidden">(initialPhase);

  useEffect(() => {
    if (phase !== "show") return;
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const hold = reduced ? 600 : 4000;
    const t1 = setTimeout(() => setPhase("leaving"), hold);
    const t2 = setTimeout(() => setPhase("hidden"), hold + (reduced ? 200 : 900));
    return () => { clearTimeout(t1); clearTimeout(t2); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "hidden") return null;

  const words = Array.from({ length: 30 }, (_, i) => ({
    top: (i * 13 + 7) % 95,
    left: (i * 23 + 11) % 95,
    size: 14 + ((i * 7) % 24),
    delay: (i % 10) * 0.18,
    i,
  }));

  return (
    <div
      aria-hidden
      className={
        "fixed inset-0 z-[100] grid place-items-center bg-[oklch(0.22_0.08_305)] overflow-hidden " +
        (phase === "leaving"
          ? "animate-[socii-bounce-out_900ms_cubic-bezier(0.5,-0.2,0.4,1)_forwards]"
          : "")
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
            className="absolute -translate-x-1/2 -translate-y-1/2 font-display font-semibold text-white/15 tracking-tight select-none animate-[socii-float_5s_ease-in-out_infinite]"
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
