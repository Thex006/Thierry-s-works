import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Bodoni_Moda } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Alegreya_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "700", "800"], variable: "--font-text" });
const title = Bodoni_Moda({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-title" });

export const metadata: Metadata = {
  title: "B&K Violins, hegedűkészítő műhely Budapesten (nem hivatalos bemutató)",
  description: "Nem hivatalos honlapötlet a B&K Violins számára a Kitebright Studiótól.",
  metadataBase: new URL("https://bk-violins-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Honlapötlet a B&K Violins számára", description: "Nem hivatalos bemutató a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#1c0d1a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${text.variable} ${title.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomhoz</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
