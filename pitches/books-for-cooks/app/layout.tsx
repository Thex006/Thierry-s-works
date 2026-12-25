import type { Metadata, Viewport } from "next";
import { Albert_Sans, Caprasimo } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Albert_Sans({ subsets: ["latin"], variable: "--font-text" });
const title = Caprasimo({ subsets: ["latin"], weight: "400", variable: "--font-title" });

export const metadata: Metadata = {
  title: "Books for Cooks, the cookbook shop in Notting Hill (unofficial demo)",
  description: "An unofficial website idea for Books for Cooks by Kitebright Studio.",
  metadataBase: new URL("https://books-for-cooks-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "A website idea for Books for Cooks", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#4b1433", width: "device-width", initialScale: 1 };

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
