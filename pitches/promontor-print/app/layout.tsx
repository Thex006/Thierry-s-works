import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Syne } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const head = Syne({ subsets: ["latin", "latin-ext"], weight: "800", variable: "--font-head" });

export const metadata: Metadata = {
  title: "Promontor Print, nyomda Budafokon (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a Promontor Printnek, a Kitebright Studio készítette.",
  metadataBase: new URL("https://promontor-print-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a Promontor Print nyomdának", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={`${text.variable} ${head.variable}`}>
      <body>
        <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomhoz</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
