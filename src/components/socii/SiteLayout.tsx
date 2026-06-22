import { Header } from "./Header";
import { Footer } from "./Footer";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { SplashScreen } from "./SplashScreen";
import { AmbientBranding } from "./AmbientBranding";
import { OfflineBoundary } from "./OfflineBoundary";
import type { ReactNode } from "react";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <OfflineBoundary>
      <SplashScreen />
      <AmbientBranding />
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingWhatsApp />
      </div>
    </OfflineBoundary>
  );
}
