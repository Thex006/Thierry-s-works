import type { Metadata, Viewport } from "next";
import { Hepta_Slab, Instrument_Sans } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Instrument_Sans({ subsets: ["latin"], variable: "--font-text" });
const head = Hepta_Slab({ subsets: ["latin"], variable: "--font-head" });

export const metadata: Metadata = {
  title: "Greyfold Flooring, wood, carpet and vinyl (example website)",
  description: "An example flooring shop website by Kitebright Studio.",
  metadataBase: new URL("https://greyfold-flooring.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Greyfold Flooring", description: "An example website by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#f1f1ea", width: "device-width", initialScale: 1 };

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
