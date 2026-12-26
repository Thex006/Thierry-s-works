import type { Metadata, Viewport } from "next";
import { Doto, Saira, Saira_Stencil } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Saira({ subsets: ["latin"], variable: "--font-text", axes: ["wdth"] });
const head = Saira_Stencil({ weight: "800", subsets: ["latin"], variable: "--font-head" });
const led = Doto({ subsets: ["latin"], weight: "900", variable: "--font-led" });

export const metadata: Metadata = {
  title: "Rahims (unofficial demo)",
  description: "An unofficial website idea for Rahims, made by Kitebright Studio.",
  metadataBase: new URL("https://rahims-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Rahims", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#0d5a3a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${head.variable} ${led.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to the page</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
