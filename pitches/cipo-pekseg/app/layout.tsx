import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const face = Sofia_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-face" });
const tall = Sofia_Sans_Extra_Condensed({ subsets: ["latin", "latin-ext"], variable: "--font-tall" });

export const metadata: Metadata = {
  title: "Cipó Pékség, Budapest (nem hivatalos demó)",
  description: "Nem hivatalos honlapterv a budapesti Cipó Pékségnek, a Kitebright Studio készítette.",
  metadataBase: new URL("https://cipo-pekseg-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Cipó Pékség honlapterv", description: "Nem hivatalos demó a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#f4f5f3", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${face.variable} ${tall.variable}`}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomra</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
