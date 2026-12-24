import type { Metadata, Viewport } from "next";
import { Overpass } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const face = Overpass({ subsets: ["latin"], variable: "--font-op", weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Blackheath Locksmiths: mobile locksmith (unofficial demo)",
  description: "An unofficial website concept for Blackheath Locksmiths, made by Kitebright Studio.",
  metadataBase: new URL("https://blackheath-locksmiths-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Blackheath Locksmiths website concept", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website" },
};
export const viewport: Viewport = { themeColor: "#d9e1e3", width: "device-width", initialScale: 1 };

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
