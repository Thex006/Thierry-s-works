import type { Metadata, Viewport } from "next";
import { Lexend } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const lexend = Lexend({ subsets: ["latin"], variable: "--font-lx" });

export const metadata: Metadata = {
  title: "London Recumbents: bike hire in the park (unofficial demo)",
  description: "An unofficial website concept for London Recumbents in Dulwich Park and Battersea Park, made by Kitebright Studio.",
  metadataBase: new URL("https://london-recumbents-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "London Recumbents website concept", description: "An unofficial demo by Kitebright Studio.", images: ["/og.jpg"], type: "website" },
};
export const viewport: Viewport = { themeColor: "#1f7a43", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={lexend.variable}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Skip to content</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
