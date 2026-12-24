import type { Metadata, Viewport } from "next";
import { Jost } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const face = Jost({ subsets: ["latin"], variable: "--font-face" });

export const metadata: Metadata = {
  title: "Mark Nicholas Design, Angel (unofficial demo)",
  description: "An unofficial website concept for Mark Nicholas Design in Islington, by Kitebright Studio.",
  metadataBase: new URL("https://mark-nicholas-design-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Mark Nicholas Design website concept", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#fafafa", width: "device-width", initialScale: 1 };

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
