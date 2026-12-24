import type { Metadata, Viewport } from "next";
import { Bree_Serif, Hanken_Grotesk } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const head = Bree_Serif({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-head" });
const text = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Babaklinika, baba- és macijavítás Budapesten (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalterv a Babaklinikának, a Kitebright Studio munkája.",
  metadataBase: new URL("https://babaklinika-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Babaklinika weboldalterv", description: "Nem hivatalos bemutató a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${head.variable} ${text.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomra</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
