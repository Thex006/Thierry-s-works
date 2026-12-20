import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Start free" };

export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell title="Start your site" sub="Free to build. No card needed." photo="/photos/owner-2.jpg">
      <AuthForm mode="signup" next={next ?? "/app/new"} />
    </AuthShell>
  );
}
