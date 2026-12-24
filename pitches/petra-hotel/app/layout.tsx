import type { Metadata, Viewport } from "next";
import { Marcellus } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const marcellus = Marcellus({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-mr" });

export const metadata: Metadata = {
  title: "Petra Hotel Nyíregyháza (nem hivatalos demó)",
  description: "Nem hivatalos honlapterv a nyíregyházi Petra Hotel számára, a Kitebright Studio munkája.",
  metadataBase: new URL("https://petra-hotel-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Petra Hotel honlapterv", description: "Nem hivatalos demó a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#170c13", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={marcellus.variable}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomra</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
