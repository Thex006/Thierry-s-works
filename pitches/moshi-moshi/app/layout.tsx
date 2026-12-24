import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Zen_Kaku_Gothic_New } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const loud = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--font-loud" });
const face = Zen_Kaku_Gothic_New({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-face" });

export const metadata: Metadata = {
  title: "Moshi Moshi, Liverpool Street (unofficial demo)",
  description: "An unofficial website concept for Moshi Moshi, the conveyor belt sushi restaurant in Liverpool Street Station, by Kitebright Studio.",
  metadataBase: new URL("https://moshi-moshi-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Moshi Moshi website concept", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#f3e8d4", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${loud.variable} ${face.variable}`}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
