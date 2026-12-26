import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Figtree, Yellowtail } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Figtree({ subsets: ["latin"], variable: "--font-text" });
const head = Yellowtail({ subsets: ["latin"], weight: "400", variable: "--font-head" });
const plate = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-plate" });

export const metadata: Metadata = {
  title: "Harefield Garage, MOTs, repairs and paint (unofficial demo)",
  description: "An unofficial website idea for Harefield Garage, made by Kitebright Studio.",
  metadataBase: new URL("https://harefield-garage-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Harefield Garage", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#17191b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${head.variable} ${plate.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
