import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], axes: ["wdth", "opsz"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Épfest, festék és építőanyag, Orczy út (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet az Épfestnek, a Kitebright Studio készítette.",
  metadataBase: new URL("https://epfest-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet az Épfestnek", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={text.variable}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomhoz</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
