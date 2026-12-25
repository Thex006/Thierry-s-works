import type { Metadata, Viewport } from "next";
import { Figtree, Hammersmith_One } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Figtree({ subsets: ["latin"], variable: "--font-text" });
const title = Hammersmith_One({ subsets: ["latin"], weight: "400", variable: "--font-title" });

export const metadata: Metadata = {
  title: "Tower Ceramics, wall and floor tiles in Camden Town since 1973 (unofficial demo)",
  description: "An unofficial website idea for Tower Ceramics, made by Kitebright Studio.",
  metadataBase: new URL("https://tower-ceramics-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Tower Ceramics", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#f3f1ea", width: "device-width", initialScale: 1 };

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
