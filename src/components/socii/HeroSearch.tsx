import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

const PLACEHOLDERS = [
  "Look up products",
  "Discover services",
  "Search places",
  "Explore businesses",
];

export function HeroSearch({ size = "lg" }: { size?: "lg" | "md" }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (q.length > 0) return;
    const t = setInterval(() => setPlaceholderIdx((i) => (i + 1) % PLACEHOLDERS.length), 2600);
    return () => clearInterval(t);
  }, [q]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    navigate({ to: "/search", search: { q: term } as any });
  }

  const padClass = size === "lg" ? "p-1.5" : "p-1";
  const inputPad = size === "lg" ? "px-2 py-3 text-base" : "px-2 py-2 text-sm";

  return (
    <form
      onSubmit={onSubmit}
      className={
        "mx-auto flex max-w-2xl items-center gap-2 rounded-full bg-white/85 dark:bg-white/10 backdrop-blur-md border border-white/40 dark:border-white/15 shadow-2xl focus-within:shadow-[0_0_0_4px_rgba(255,255,255,0.35),0_24px_60px_-20px_rgba(0,0,0,0.35)] transition " +
        padClass
      }
    >
      <Search className="ml-4 size-5 text-muted-foreground shrink-0" />
      <div className="relative flex-1">
        <input
          ref={inputRef}
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search Socii"
          className={"w-full bg-transparent text-foreground outline-none placeholder:text-transparent " + inputPad}
        />
        {q.length === 0 && (
          <span className="pointer-events-none absolute inset-0 flex items-center overflow-hidden">
            <span
              key={placeholderIdx}
              className="px-2 text-muted-foreground/80 animate-[socii-placeholder_2.6s_ease-in-out_forwards]"
            >
              {PLACEHOLDERS[placeholderIdx]}
            </span>
          </span>
        )}
      </div>
      <button
        type="submit"
        aria-label="Search"
        className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground hover:opacity-90 transition shrink-0"
      >
        <Search className="size-4" />
      </button>
      <style>{`
        @keyframes socii-placeholder {
          0% { opacity: 0; transform: translateY(8px); }
          12% { opacity: 1; transform: translateY(0); }
          80% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-8px); }
        }
      `}</style>
    </form>
  );
}
