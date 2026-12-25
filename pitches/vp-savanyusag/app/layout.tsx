import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Sansita_Swashed } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const title = Sansita_Swashed({ subsets: ["latin", "latin-ext"], weight: ["700", "800"], variable: "--font-title" });

export const metadata: Metadata = {
  title: "V.P. Savanyúság, 27 féle savanyúság Rákospalotáról (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a V.P. Savanyúság Kft.-nek, a Kitebright Studio készítette.",
  metadataBase: new URL("https://vp-savanyusag-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a V.P. Savanyúságnak", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#f6e04b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${text.variable} ${title.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomhoz</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
