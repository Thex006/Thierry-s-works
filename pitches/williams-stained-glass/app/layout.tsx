import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Grenze_Gotisch } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const show = Grenze_Gotisch({ subsets: ["latin"], variable: "--font-show" });
const text = Alegreya_Sans({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Williams Stained Glass Studio, Pittsburgh (unofficial demo)",
  description: "An unofficial website idea for Williams Stained Glass Studio, made by Kitebright Studio.",
  metadataBase: new URL("https://williams-stained-glass.by-kitebright.pages.dev"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Williams Stained Glass Studio", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_US" },
};
export const viewport: Viewport = { themeColor: "#f6f0e0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${show.variable} ${text.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
