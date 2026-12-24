import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { ModeProvider } from "@/lib/mode";
import "./globals.css";

const face = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], variable: "--font-face", axes: ["wdth", "opsz"] });

export const metadata: Metadata = {
  title: "Szatmárkert, szatmári alma (nem hivatalos bemutató)",
  description: "Nem hivatalos weboldalterv a Szatmárkert-Hodász Szövetkezetnek, a Kitebright Studio munkája.",
  metadataBase: new URL("https://szatmarkert-concept.vercel.app"),
  robots: { index: false, follow: false, noarchive: true },
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Szatmárkert weboldalterv", description: "Nem hivatalos bemutató a Kitebright Studiótól.", images: ["/og.jpg"], type: "website", locale: "hu_HU" },
};
export const viewport: Viewport = { themeColor: "#cddd94", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu" className={face.variable}>
      <body>
        <a href="#main" className="btn button-sm sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]">Ugrás a tartalomra</a>
        <ModeProvider>{children}</ModeProvider>
      </body>
    </html>
  );
}
