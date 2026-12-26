import type { Metadata, Viewport } from "next";
import { Mogra, Rethink_Sans } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Rethink_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const head = Mogra({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-head" });

export const metadata: Metadata = {
  title: "Koch-Danica Cukrászda, Óbuda (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a Koch-Danica Cukrászdának, a Kitebright Studio készítette.",
  metadataBase: new URL("https://koch-danica-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a Koch-Danica Cukrászdának", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#f7b9c1", width: "device-width", initialScale: 1 };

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
