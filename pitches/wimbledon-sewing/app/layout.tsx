import type { Metadata, Viewport } from "next";
import { Alfa_Slab_One, Public_Sans } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Public_Sans({ subsets: ["latin"], variable: "--font-text" });
const title = Alfa_Slab_One({ subsets: ["latin"], weight: "400", variable: "--font-title" });

export const metadata: Metadata = {
  title: "Wimbledon Sewing Machine Co, Tooting Bec (unofficial demo)",
  description: "An unofficial website idea for Wimbledon Sewing Machine Co Ltd, made by Kitebright Studio.",
  metadataBase: new URL("https://wimbledon-sewing-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Wimbledon Sewing Machine Co", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#1d3c75", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${title.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
