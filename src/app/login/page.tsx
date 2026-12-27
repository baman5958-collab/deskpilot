import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { LoginForm } from "@/components/layout/login-form";
import { Card } from "@/components/ui/card";
import { getUser } from "@/lib/server/auth";
import { publicDemoAccounts } from "@/lib/server/users";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNextPath((await searchParams).next);
  if (await getUser()) redirect(next);
  const demo = publicDemoAccounts();

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="w-full max-w-sm space-y-4">
        <Logo />
        <Card>
          <h1 className="mb-4 text-xl font-bold">Sign in</h1>
          <LoginForm next={next} />
        </Card>
        {demo.length > 0 && (
          <Card className="text-sm">
            <h2 className="font-semibold">Demo accounts</h2>
            <ul className="mt-2 space-y-1 text-muted">
              {demo.map((a) => (
                <li key={a.email} className="break-all">
                  {a.role}: {a.email} / {a.password}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </main>
  );
}
