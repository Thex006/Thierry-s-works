import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const face = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-face" });

export const metadata: Metadata = {
  title: "Framesmith, Earls Court (unofficial demo)",
  description: "An unofficial website concept for Framesmith in Earls Court, by Kitebright Studio.",
  metadataBase: new URL("https://framesmith-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Framesmith website concept", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#fbfaf8", width: "device-width", initialScale: 1 };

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
