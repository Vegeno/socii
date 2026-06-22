import { useEffect, useState } from "react";
import { Download } from "lucide-react";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallAppButton({ className = "" }: { className?: string }) {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const standalone = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as any).standalone;
    if (standalone) setInstalled(true);
    const onPrompt = (e: Event) => { e.preventDefault(); setDeferred(e as BIPEvent); };
    const onInstalled = () => { setInstalled(true); setDeferred(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  async function onClick() {
    if (deferred) {
      try {
        await deferred.prompt();
        await deferred.userChoice;
        setDeferred(null);
        return;
      } catch { /* fall through to help */ }
    }
    setShowHelp(true);
  }

  return (
    <>
      <button
        onClick={onClick}
        className={"inline-flex items-center gap-2 rounded-full bg-gold text-gold-foreground px-4 py-2.5 text-sm font-medium hover:opacity-90 transition shadow-soft " + className}
      >
        <Download className="size-4" /> Get Socii App (Android)
      </button>
      {showHelp && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/60 p-5" onClick={() => setShowHelp(false)}>
          <div onClick={(e) => e.stopPropagation()} className="max-w-md w-full rounded-2xl bg-card border border-border p-6 text-foreground">
            <h3 className="font-display text-xl">Install Socii</h3>
            <p className="mt-2 text-sm text-muted-foreground">Add Socii to your home screen for an app-like experience.</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li><strong>Android (Chrome):</strong> Tap the menu (⋮) and choose <em>Add to Home screen</em> or <em>Install app</em>.</li>
              <li><strong>iPhone (Safari):</strong> Tap the share button and choose <em>Add to Home Screen</em>.</li>
              <li><strong>Desktop:</strong> Look for the install icon in your browser's address bar.</li>
            </ul>
            <button onClick={() => setShowHelp(false)} className="mt-6 w-full rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">Got it</button>
          </div>
        </div>
      )}
    </>
  );
}
