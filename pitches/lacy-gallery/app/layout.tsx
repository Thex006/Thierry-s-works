import type { Metadata, Viewport } from "next";
import { Libre_Caslon_Text } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const caslon = Libre_Caslon_Text({ subsets: ["latin"], variable: "--font-lc", weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Lacy Gallery: antique and period frames (unofficial demo)",
  description: "An unofficial website concept for Lacy Gallery on Westbourne Grove, made by Kitebright Studio.",
  metadataBase: new URL("https://lacy-gallery-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Lacy Gallery website concept", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website" },
};
export const viewport: Viewport = { themeColor: "#f2bc3b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={caslon.variable}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
