import type { Metadata, Viewport } from "next";
import { Covered_By_Your_Grace, Familjen_Grotesk, League_Gothic, Rozha_One } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-text" });
const title = Rozha_One({ subsets: ["latin"], weight: "400", variable: "--font-title" });
const credit = League_Gothic({ subsets: ["latin"], variable: "--font-credit" });
const pen = Covered_By_Your_Grace({ subsets: ["latin"], weight: "400", variable: "--font-pen" });

export const metadata: Metadata = {
  title: "The Lacquer Chest, antiques and prop hire in Kensington (unofficial demo)",
  description: "An unofficial website idea for The Lacquer Chest, made by Kitebright Studio.",
  metadataBase: new URL("https://lacquer-chest-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for The Lacquer Chest", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#0a3323", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${title.variable} ${credit.variable} ${pen.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
