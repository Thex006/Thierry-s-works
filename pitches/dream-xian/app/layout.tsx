import type { Metadata, Viewport } from "next";
import { Nanum_Pen_Script, Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const tall = Sofia_Sans_Extra_Condensed({ weight: "800", subsets: ["latin"], variable: "--font-tall" });
const face = Sofia_Sans({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-face" });
const pen = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], variable: "--font-pen", preload: false });

export const metadata: Metadata = {
  title: "Dream Xi'an, Tower Place (unofficial demo)",
  description: "An unofficial website concept for Dream Xi'an, the hand-pulled noodle restaurant by the Tower of London, by Kitebright Studio.",
  metadataBase: new URL("https://dream-xian-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Dream Xi'an website concept", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#8f150c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${tall.variable} ${face.variable} ${pen.variable}`}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
