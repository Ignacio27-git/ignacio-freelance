import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { Footer } from "@/components/sections/Footer";
import { site } from "@/config/site";
import { seo } from "@/content/seo";
import "./globals.css";

// Variable font: one self-hosted file, no weight list. Weights in use
// (400, 500, 700, 800) are a design convention, not a loader argument.
const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hanken-grotesk",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // A plain string, no title.template: legal titles stay full (D-99).
  title: seo.title,
  description: seo.description,
  // The canonical lives in each page. Pages that need their own og:url
  // rebuild openGraph through pageOpenGraph (shallow merge); interstitials
  // inherit this one, home url included.
  openGraph: {
    type: "website",
    locale: seo.locale,
    siteName: seo.siteName,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  // The number is plain text; /llamar owns the tel: hand-off (HS-4).
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#2c3a35",
  colorScheme: "dark",
  // Lets the fixed dock reach the screen edge; globals.css reserves the inset.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={hankenGrotesk.variable}>
      <body>
        {children}
        <Footer />
      </body>
    </html>
  );
}
