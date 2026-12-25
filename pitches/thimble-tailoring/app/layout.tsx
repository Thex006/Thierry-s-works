import type { Metadata, Viewport } from "next";
import { Mulish, Yeseva_One } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Mulish({ subsets: ["latin"], variable: "--font-text" });
const head = Yeseva_One({ subsets: ["latin"], weight: "400", variable: "--font-head" });

export const metadata: Metadata = {
  title: "Thimble (unofficial demo)",
  description: "An unofficial website idea for Thimble, made by Kitebright Studio.",
  metadataBase: new URL("https://thimble-tailoring-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Thimble", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#2a2830", width: "device-width", initialScale: 1 };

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
