import type { Metadata, Viewport } from "next";
import { Barlow, Big_Shoulders } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Barlow({ subsets: ["latin", "latin-ext"], weight: ["400", "600", "700"], variable: "--font-text" });
const title = Big_Shoulders({ subsets: ["latin", "latin-ext"], variable: "--font-title" });

export const metadata: Metadata = {
  title: "M-Magév, szerszámgépek felújítása Nyíregyházán (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldal-ötlet az M-Magév Kkt. számára, a Kitebright Studiótól.",
  metadataBase: new URL("https://m-magev-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldal-ötlet az M-Magév számára", description: "Nem hivatalos bemutató a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#14160f", width: "device-width", initialScale: 1 };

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
