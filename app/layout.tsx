import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { MobileCTABar } from "@/components/sections/MobileCTABar";
import { JsonLd } from "@/components/ui/JsonLd";
import { SceneMotion } from "@/components/ui/SceneMotion";
import { agencyLd, personLd, websiteLd } from "@/lib/schema";
import { people } from "@/content/people";
import { llms, publishedOffers } from "@/content/site-nav";
import { site } from "@/lib/site";

const display = localFont({ src: "./fonts/archivo-var.woff2", weight: "100 900", variable: "--font-display", display: "swap" });
const body = localFont({ src: "./fonts/inter-var.woff2", weight: "100 900", variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Isovertic | Get Found When People Look You Up", template: "%s | Isovertic" },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", images: [site.images.og] },
  twitter: { card: "summary_large_image", images: [site.images.og] },
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

// The two people named on the site. Their Person nodes go on every page so the founder reference always resolves.
const LEADS = new Set(["george-stoff", "kristen-coughlin"]);

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F5F4F0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        
        <JsonLd data={agencyLd({ description: llms.summary, knowsAbout: llms.knowsAbout, offers: publishedOffers })} />
        <JsonLd data={websiteLd()} />
        {people.filter((p) => LEADS.has(p.slug)).map((p) => (
          <JsonLd key={p.slug} data={personLd(p)} />
        ))}
        <div className="scroll-progress" aria-hidden="true" />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MobileCTABar />
        <SceneMotion />
      </body>
    </html>
  );
}

