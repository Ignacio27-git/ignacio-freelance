import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { Footer } from "@/components/sections/Footer";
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
  title: "Ignacio Jiménez",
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
