import type { Metadata, Viewport } from "next";
import { Oxanium, Red_Hat_Text } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Red_Hat_Text({ subsets: ["latin"], variable: "--font-text" });
const head = Oxanium({ subsets: ["latin"], variable: "--font-head" });


export const metadata: Metadata = {
  title: "King’s Cross Computer Centre (unofficial demo)",
  description: "An unofficial website idea for King’s Cross Computer Centre, made by Kitebright Studio.",
  metadataBase: new URL("https://kings-cross-computers-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for King’s Cross Computer Centre", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#2a1149", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${head.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
