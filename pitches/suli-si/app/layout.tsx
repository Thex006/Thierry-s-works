import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Kanit } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const title = Kanit({ subsets: ["latin", "latin-ext"], weight: "800", style: "italic", variable: "--font-title" });

export const metadata: Metadata = {
  title: "Suli Sí, síkölcsönző Budapesten (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a Suli Sí Bt. számára, a Kitebright Studio munkája.",
  metadataBase: new URL("https://suli-si-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a Suli Sí számára", description: "Nem hivatalos bemutató, a Kitebright Studio munkája.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#2a1065", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${text.variable} ${title.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomra</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
