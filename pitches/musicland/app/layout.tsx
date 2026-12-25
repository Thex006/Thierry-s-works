import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Onest({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const title = Unbounded({ subsets: ["latin", "latin-ext"], variable: "--font-title" });

export const metadata: Metadata = {
  title: "musicland, használt lemezek Budapesten (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a musicland.hu Kft. számára, a Kitebright Studio munkája.",
  metadataBase: new URL("https://musicland-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a musicland számára", description: "Nem hivatalos bemutató, a Kitebright Studio munkája.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#0c0a0a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${text.variable} ${title.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomra</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
