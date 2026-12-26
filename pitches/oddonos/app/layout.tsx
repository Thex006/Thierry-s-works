import type { Metadata, Viewport } from "next";
import { Climate_Crisis, Familjen_Grotesk, Sacramento } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Familjen_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const head = Climate_Crisis({ subsets: ["latin"], variable: "--font-head", axes: ["YEAR"] });
const pipe = Sacramento({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-pipe" });

export const metadata: Metadata = {
  title: "Oddono's, Italian gelato in London (unofficial demo)",
  description: "An unofficial website idea for Oddono's, made by Kitebright Studio.",
  metadataBase: new URL("https://oddonos-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Oddono's", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#004e9c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${head.variable} ${pipe.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
