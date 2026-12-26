import type { Metadata, Viewport } from "next";
import { Golos_Text, MuseoModerno } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const text = Golos_Text({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const head = MuseoModerno({ subsets: ["latin", "latin-ext"], variable: "--font-head" });

export const metadata: Metadata = {
  title: "Ko-Csi, üzemanyagpumpa és kipufogó (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalötlet a Ko-Csi Kft.-nek, a Kitebright Studio készítette.",
  metadataBase: new URL("https://ko-csi-kitebright.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Weboldalötlet a Ko-Csi Kft.-nek", description: "Nem hivatalos bemutató, a Kitebright Studio készítette.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#e3e6e8", width: "device-width", initialScale: 1 };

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
