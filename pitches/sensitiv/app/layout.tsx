import type { Metadata, Viewport } from "next";
import { Albert_Sans, Gabarito } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Albert_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const title = Gabarito({ subsets: ["latin", "latin-ext"], variable: "--font-title" });

export const metadata: Metadata = {
  title: "Sensitiv Lábászat, egyedi cipő és talpbetét a Dob utcában (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a Sensitiv Lábászatnak, a Kitebright Studio készítette.",
  metadataBase: new URL("https://sensitiv-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a Sensitiv Lábászatnak", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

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
