/**
 * Decorative section divider — thick, rounded, warm-purple.
 * Use between major homepage/page sections.
 */
export function SectionDivider({ className = "" }: { className?: string }) {
  return (
    <div className={"container-socii py-4 " + className} aria-hidden>
      <div className="mx-auto flex items-center gap-4 max-w-3xl">
        <span className="h-[6px] flex-1 rounded-full bg-gradient-to-r from-transparent via-primary/70 to-primary" />
        <span className="size-2.5 rounded-full bg-primary shadow-[0_0_12px_color-mix(in_oklab,var(--primary)_60%,transparent)]" />
        <span className="h-[6px] flex-1 rounded-full bg-gradient-to-l from-transparent via-primary/70 to-primary" />
      </div>
    </div>
  );
}
