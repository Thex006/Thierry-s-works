import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";
import { Reveal } from "@/components/marketing/Reveal";
import { SmoothScroll } from "@/components/marketing/SmoothScroll";
import { currentUser } from "@/lib/auth";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Nav signedIn={!!user} />
      <main id="main">{children}</main>
      <Footer />
      <Reveal />
      <SmoothScroll />
    </>
  );
}
