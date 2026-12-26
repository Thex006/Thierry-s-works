import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const head = Bodoni_Moda({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--font-head" });

export const metadata: Metadata = {
  title: "Dunapark Nails, műköröm alapanyagok (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a Dunapark Nailsnek, a Kitebright Studio készítette.",
  metadataBase: new URL("https://dunapark-nails-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a Dunapark Nailsnek", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#0e1436", width: "device-width", initialScale: 1 };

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
