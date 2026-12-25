import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Dela_Gothic_One, Instrument_Sans } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const soft = Bagel_Fat_One({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-soft" });
const hard = Dela_Gothic_One({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-hard" });

export const metadata: Metadata = {
  title: "V+3B, műgyanta üzlet Zuglóban (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a V+3B Bt.-nek, a Kitebright Studio készítette.",
  metadataBase: new URL("https://v3b-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a V+3B műgyanta üzletnek", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#f3f7f6", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${text.variable} ${soft.variable} ${hard.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomhoz</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
