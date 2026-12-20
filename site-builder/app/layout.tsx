import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVars } from "./fonts";

export const metadata: Metadata = {
  title: { default: "Plinth, websites for local businesses", template: "%s · Plinth" },
  description: "Pick a template made for your trade, edit it like a document and publish when you are ready. Start free, pay when you go live.",
  openGraph: {
    title: "Plinth, websites for local businesses",
    description: "Pick a template made for your trade, edit it like a document and publish when you are ready.",
    images: ["/og.jpg"],
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#f2f3f7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
