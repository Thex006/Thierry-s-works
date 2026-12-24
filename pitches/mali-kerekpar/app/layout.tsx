import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-ar" });

export const metadata: Metadata = {
  title: "Mali kerékpár (nem hivatalos demó)",
  description: "Nem hivatalos honlapterv a budapesti Mali kerékpárnak, a Kitebright Studio munkája.",
  metadataBase: new URL("https://mali-kerekpar-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Mali kerékpár honlapterv", description: "Nem hivatalos demó a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#0f1012", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={archivo.variable}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomra</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
