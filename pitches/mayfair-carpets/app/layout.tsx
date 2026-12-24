import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Young_Serif } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-text" });
const title = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-title" });

export const metadata: Metadata = {
  title: "Mayfair Carpet Gallery, fine carpets in Knightsbridge (unofficial demo)",
  description: "An unofficial website idea for Mayfair Carpet Gallery by Kitebright Studio.",
  metadataBase: new URL("https://mayfair-carpets-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Mayfair Carpet Gallery", description: "Unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#141b33", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${title.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
