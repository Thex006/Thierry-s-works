import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const face = Instrument_Sans({ subsets: ["latin"], variable: "--font-face" });

export const metadata: Metadata = {
  title: "Sinai and Sons, London (unofficial demo)",
  description: "An unofficial website concept for Sinai and Sons on Kensington Church Street, by Kitebright Studio.",
  metadataBase: new URL("https://sinai-and-sons-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Sinai and Sons website concept", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={face.variable}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
