import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Sofia_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const title = Sofia_Sans_Extra_Condensed({ subsets: ["latin", "latin-ext"], weight: "800", variable: "--font-title" });

export const metadata: Metadata = {
  title: "Felka-Csavar, kötőelem szaküzlet Budapesten (nem hivatalos bemutató)",
  description: "Nem hivatalos honlapötlet a Felka-Csavar Kft. számára a Kitebright Studiótól.",
  metadataBase: new URL("https://felka-csavar-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Honlapötlet a Felka-Csavar számára", description: "Nem hivatalos bemutató a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#10211d", width: "device-width", initialScale: 1 };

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
