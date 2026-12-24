import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const type = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-type" });

export const metadata: Metadata = {
  title: "Hotfrost, refrigeration and air conditioning parts (unofficial demo)",
  description: "An unofficial website idea for Hotfrost Limited by Kitebright Studio.",
  metadataBase: new URL("https://hotfrost-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Hotfrost", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#f1f6f9", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={type.variable}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
