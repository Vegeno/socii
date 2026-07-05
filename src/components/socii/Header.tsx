import { Link } from "@tanstack/react-router";
import { Moon, Sun, Phone, Menu, X, Search } from "lucide-react";
import { useState } from "react";
import { useTheme } from "@/lib/theme";
import { SOCII_PHONE } from "@/lib/format";
import { Logo } from "./Logo";

const navItems = [
  { to: "/", label: "Home", exact: true },
  { to: "/products", label: "Products" },
  { to: "/services", label: "Services" },
  { to: "/categories", label: "Categories" },
  { to: "/locations", label: "Locations" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];


export function Header() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="container-socii flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <Logo className="h-9 w-9" />
          <span className="font-display text-xl font-semibold tracking-tight">Socii</span>
        </Link>
        <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium">
          {navItems.map((i) => (
            <Link
              key={i.to}
              to={i.to}
              activeOptions={i.exact ? { exact: true } : undefined}
              className="group relative rounded-full px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
              activeProps={{ className: "text-primary bg-primary/10" }}
            >
              <span className="relative z-10">{i.label}</span>
              <span className="pointer-events-none absolute inset-x-3 -bottom-0.5 h-px scale-x-0 origin-left rounded-full bg-primary transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/search" aria-label="Search" className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition">
            <Search className="size-4" />
          </Link>
          <a href={`tel:${SOCII_PHONE.replace(/\s+/g, "")}`} className="hidden md:inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
            <Phone className="size-3.5" /> {SOCII_PHONE}
          </a>
          <button onClick={toggle} aria-label="Toggle theme" className="grid size-9 place-items-center rounded-full border border-border hover:border-primary/40 transition">
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" className="lg:hidden grid size-9 place-items-center rounded-full border border-border">
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border bg-background">
          <nav className="container-socii flex flex-col py-3">
            {navItems.map((i) => (
              <Link
                key={i.to}
                to={i.to}
                activeOptions={i.exact ? { exact: true } : undefined}
                onClick={() => setOpen(false)}
                className="py-3 text-sm font-medium text-foreground/90 border-b border-border/40 last:border-0"
                activeProps={{ className: "text-primary" }}
              >
                {i.label}
              </Link>
            ))}

          </nav>
        </div>
      )}
    </header>
  );
}
