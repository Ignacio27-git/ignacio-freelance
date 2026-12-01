import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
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
};

export const viewport: Viewport = {
  themeColor: "#2c3a35",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={hankenGrotesk.variable}>
      <body>{children}</body>
    </html>
  );
}
