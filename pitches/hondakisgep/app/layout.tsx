import type { Metadata, Viewport } from "next";
import { Anybody, Instrument_Sans } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const head = Anybody({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-head" });

export const metadata: Metadata = {
  title: "Transaggregát, Honda kisgépek (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a Transaggregát Kft.-nek, a Kitebright Studio készítette.",
  metadataBase: new URL("https://hondakisgep-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a Transaggregát Kft.-nek", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#0b1626", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${text.variable} ${head.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomhoz</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
