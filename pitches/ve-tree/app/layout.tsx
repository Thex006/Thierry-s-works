import type { Metadata, Viewport } from "next";
import { Caprasimo, Gabarito } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const show = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-show" });
const text = Gabarito({ subsets: ["latin"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "V&E Tree Service, Orange, California (unofficial demo)",
  description: "An unofficial website idea for V&E Tree Service, made by Kitebright Studio.",
  metadataBase: new URL("https://ve-tree.by-kitebright.pages.dev"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for V&E Tree Service", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_US" },
};
export const viewport: Viewport = { themeColor: "#2a1206", width: "device-width", initialScale: 1 };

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
