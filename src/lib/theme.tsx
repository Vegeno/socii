import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Theme = "light" | "dark";
const ThemeCtx = createContext<{ theme: Theme; toggle: () => void } | null>(null);

const STORAGE_KEY = "socii-theme";
const OVERRIDE_KEY = "socii-theme-override";

// Light 6:00 AM – 5:59 PM, Dark 6:00 PM – 5:59 AM (local time)
function scheduledTheme(): Theme {
  const h = new Date().getHours();
  return h >= 6 && h < 18 ? "light" : "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const overriddenRef = useRef(false);

  useEffect(() => {
    let overridden = false;
    let initial: Theme = scheduledTheme();
    try {
      overridden = localStorage.getItem(OVERRIDE_KEY) === "1";
      if (overridden) {
        const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
        if (stored === "light" || stored === "dark") initial = stored;
      }
    } catch {}
    overriddenRef.current = overridden;
    setTheme(initial);

    // Auto-schedule tick when user has NOT overridden
    const tick = () => {
      if (overriddenRef.current) return;
      setTheme(scheduledTheme());
    };
    const id = window.setInterval(tick, 60_000);
    const onVis = () => tick();
    document.addEventListener("visibilitychange", onVis);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem(STORAGE_KEY, theme); } catch {}
  }, [theme]);

  function toggle() {
    overriddenRef.current = true;
    try { localStorage.setItem(OVERRIDE_KEY, "1"); } catch {}
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }

  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeCtx);
  if (!ctx) return { theme: "light" as Theme, toggle: () => {} };
  return ctx;
}
