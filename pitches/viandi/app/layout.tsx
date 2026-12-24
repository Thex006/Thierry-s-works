import type { Metadata, Viewport } from "next";
import { Overpass, Overpass_Mono } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

// Overpass comes from the lettering of road signs, which suits an airport.
const text = Overpass({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const mono = Overpass_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Viandi, bőröndök és bőröndjavítás a Lehel térnél (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalterv a Viandinak, a Kitebright Studio munkája.",
  metadataBase: new URL("https://viandi-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Viandi weboldalterv", description: "Nem hivatalos bemutató a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#16181c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${text.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomra</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
