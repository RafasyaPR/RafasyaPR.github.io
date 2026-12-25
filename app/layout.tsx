import type { Metadata } from "next";
import "./globals.css";
import { profile } from "@/data/portfolio";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Boot } from "@/components/ui/Boot";
import FaultyTerminal from "@/components/effects/FaultyTerminal";
export const metadata: Metadata = {
  title: `${profile.name} — TVA Personnel Archive`,
  description: profile.intro,
  metadataBase: new URL(profile.siteUrl),
  openGraph: { title: `${profile.name} — Portfolio`, description: profile.intro, type: "website" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <div className="faulty-background" aria-hidden="true">
          <FaultyTerminal
            tint="#f97316"
            glyphs="blocks"
            scale={1.7}
            digitSize={1.25}
            timeScale={0.1}
            brightness={0.5}
            glow={0.5}
            persistence={1}
            mouseStrength={0.1}
            mouseGlow={0.6}
            curvature={0}
            vignette={0.25}
            clickEffect="glitch"
            glitchAmount={1.9}
            noiseAmp={0.6}
            chromaticAberration={2.7}
          />
        </div>

        <div className="site-content">
          <Boot />
          <Navbar />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
