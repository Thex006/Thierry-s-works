import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = { title: "Log in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell title="Welcome back" sub="Pick up where you left off." photo="/photos/owner-7.jpg">
      <AuthForm mode="login" next={next ?? "/app"} />
    </AuthShell>
  );
}
