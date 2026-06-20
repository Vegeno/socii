import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";

type Variant = "fade-up" | "fade" | "slide-left" | "slide-right" | "scale-in";

const variantInitial: Record<Variant, CSSProperties> = {
  "fade-up": { opacity: 0, transform: "translate3d(0, 24px, 0)" },
  fade: { opacity: 0 },
  "slide-left": { opacity: 0, transform: "translate3d(-32px, 0, 0)" },
  "slide-right": { opacity: 0, transform: "translate3d(32px, 0, 0)" },
  "scale-in": { opacity: 0, transform: "scale(0.96)" },
};

const visibleStyle: CSSProperties = {
  opacity: 1,
  transform: "translate3d(0, 0, 0) scale(1)",
};

export function Reveal({
  children,
  as: Tag = "div",
  variant = "fade-up",
  delay = 0,
  duration = 700,
  className,
  once = true,
}: {
  children: ReactNode;
  as?: any;
  variant?: Variant;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) { setShown(true); return; }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setShown(true);
            if (once) io.disconnect();
          } else if (!once) {
            setShown(false);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, once]);

  const style: CSSProperties = reduced
    ? {}
    : {
        ...(shown ? visibleStyle : variantInitial[variant]),
        transition: `opacity ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        willChange: "opacity, transform",
      };

  return (
    <Tag ref={ref as any} className={className} style={style}>
      {children}
    </Tag>
  );
}
