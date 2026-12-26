import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Kalam } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Host_Grotesk({ subsets: ["latin"], variable: "--font-text" });
const pen = Kalam({ subsets: ["latin"], weight: "700", variable: "--font-pen" });

export const metadata: Metadata = {
  title: "Simply Maintained, property maintenance in London and Surrey (unofficial demo)",
  description: "An unofficial website idea for Simply Maintained, made by Kitebright Studio.",
  metadataBase: new URL("https://simply-maintained-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Simply Maintained", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${pen.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
