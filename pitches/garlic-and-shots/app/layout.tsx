import type { Metadata, Viewport } from "next";
import { Afacad, Ultra } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const show = Ultra({ subsets: ["latin"], weight: "400", variable: "--font-show" });
const text = Afacad({ subsets: ["latin"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Garlic & Shots, 14 Frith Street, Soho (unofficial demo)",
  description: "An unofficial website idea for Garlic & Shots, made by Kitebright Studio.",
  metadataBase: new URL("https://garlic-and-shots-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Garlic & Shots", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#0b0a0a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${show.variable} ${text.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
