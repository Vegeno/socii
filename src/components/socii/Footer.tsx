import { Link } from "@tanstack/react-router";
import { Instagram, Twitter, Facebook, Phone, MessageCircle, Mail, ShieldCheck } from "lucide-react";
import { SOCII_PHONE, SOCII_EMAIL, whatsappLink } from "@/lib/format";
import { NewsletterForm } from "./NewsletterForm";
import { Logo } from "./Logo";
import { InstallAppButton } from "./InstallAppButton";

export function Footer() {
  return (
    <footer className="mt-32 bg-[oklch(0.22_0.06_305)] text-[oklch(0.96_0.015_320)]">
      <div className="container-socii py-16 md:py-20 grid gap-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2">
            <Logo className="h-10 w-10" />
            <span className="font-display text-2xl font-semibold tracking-tight">Socii</span>
          </Link>
          <p className="mt-5 text-sm text-white/70 leading-relaxed max-w-xs">
            A premium discovery platform for services and products you can trust.
          </p>
          <div className="mt-6">
            <InstallAppButton />
          </div>
          <div className="mt-6 flex gap-3 text-white/70">
            <a href="#" className="size-9 grid place-items-center rounded-full border border-white/15 hover:bg-white/10 transition"><Instagram className="size-4" /></a>
            <a href="#" className="size-9 grid place-items-center rounded-full border border-white/15 hover:bg-white/10 transition"><Twitter className="size-4" /></a>
            <a href="#" className="size-9 grid place-items-center rounded-full border border-white/15 hover:bg-white/10 transition"><Facebook className="size-4" /></a>
          </div>
        </div>

        <div>
          <h4 className="font-display text-base mb-5 text-white">Explore</h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li><Link to="/services" className="hover:text-white">Services</Link></li>
            <li><Link to="/products" className="hover:text-white">Products</Link></li>
            <li><Link to="/categories" className="hover:text-white">Categories</Link></li>
            <li><Link to="/locations" className="hover:text-white">Nigerian cities</Link></li>
            <li><Link to="/search" className="hover:text-white">Search</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-base mb-5 text-white">Company</h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li><Link to="/about" className="hover:text-white">About</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link to="/affiliate-disclosure" className="hover:text-white">Affiliate disclosure</Link></li>
            <li><Link to="/editorial-policy" className="hover:text-white">Editorial policy</Link></li>
            <li><Link to="/privacy" className="hover:text-white">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms</Link></li>
            <li><Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-white"><ShieldCheck className="size-3.5" /> Admin</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-base mb-5 text-white">Get in touch</h4>
          <ul className="space-y-3 text-sm text-white/70">
            <li><a href={`tel:${SOCII_PHONE.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-white"><Phone className="size-4" /> {SOCII_PHONE}</a></li>
            <li><a href={whatsappLink("Hi Socii team")} className="inline-flex items-center gap-2 hover:text-white"><MessageCircle className="size-4" /> WhatsApp</a></li>
            <li><a href={`mailto:${SOCII_EMAIL}`} className="inline-flex items-center gap-2 hover:text-white"><Mail className="size-4" /> {SOCII_EMAIL}</a></li>
          </ul>
          <div className="mt-6">
            <p className="text-xs text-white/60 mb-2">Get our weekly picks</p>
            <NewsletterForm dark />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-socii py-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/55">
          <p>© {new Date().getFullYear()} Socii. All rights reserved.</p>
          <p>Made with care.</p>
        </div>
      </div>
    </footer>
  );
}
