import type { Metadata, Viewport } from "next";
import { Chango, Figtree } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Figtree({ subsets: ["latin"], variable: "--font-text" });
const sign = Chango({ subsets: ["latin"], weight: "400", variable: "--font-sign" });

export const metadata: Metadata = {
  title: "Brook Farm Sausages, London (unofficial demo)",
  description: "An unofficial website idea for Brook Farm Sausages, made by Kitebright Studio.",
  metadataBase: new URL("https://brook-farm-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Brook Farm Sausages", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#ffc526", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${sign.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
