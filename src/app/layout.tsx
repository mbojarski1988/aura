import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";

// Designed for readers with low vision, which suits people reading through a migraine.
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin", "latin-ext"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Aura – głosowy dziennik migreny",
  description: "Opowiedz o bólu głowy, sprawdź wpis i zapisz go w dzienniku.",
};

export const viewport: Viewport = { themeColor: "#101416" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${atkinson.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
