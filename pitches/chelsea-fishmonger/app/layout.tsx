import type { Metadata, Viewport } from "next";
import { Commissioner, Shrikhand } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Commissioner({ subsets: ["latin"], variable: "--font-text" });
const title = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-title" });

export const metadata: Metadata = {
  title: "The Chelsea Fishmonger, fresh fish on Cale Street (unofficial demo)",
  description: "An unofficial website idea for The Chelsea Fishmonger, made by Kitebright Studio.",
  metadataBase: new URL("https://chelsea-fishmonger-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for The Chelsea Fishmonger", description: "Unofficial demo, made by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#06323a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${text.variable} ${title.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
