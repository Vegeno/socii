export function AmbientBranding() {
  const words = Array.from({ length: 14 }, (_, i) => {
    const top = (i * 17 + 5) % 95;
    const left = (i * 29 + 9) % 90;
    const size = 80 + ((i * 13) % 140);
    const rot = ((i * 37) % 30) - 15;
    return { top, left, size, rot, i };
  });
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden">
      {words.map((w) => (
        <span
          key={w.i}
          style={{
            top: `${w.top}%`,
            left: `${w.left}%`,
            fontSize: `${w.size}px`,
            transform: `translate(-50%, -50%) rotate(${w.rot}deg)`,
          }}
          className="absolute font-display font-bold tracking-tight select-none text-[oklch(0.42_0.16_310)]/[0.035] dark:text-white/[0.04]"
        >
          Socii
        </span>
      ))}
    </div>
  );
}
