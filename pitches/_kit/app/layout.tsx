import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Figtree({ subsets: ["latin"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "COMPANY (unofficial demo)",
  description: "An unofficial website idea for COMPANY, made by Kitebright Studio.",
  metadataBase: new URL("https://NAME-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for COMPANY", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={text.variable}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
