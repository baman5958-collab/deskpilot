import { Bot, Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const FEATURES = [
  { icon: Bot, title: "AI copilot", text: "Ask what needs attention and draft replies that stream in as they are written." },
  { icon: Search, title: "Fast triage", text: "Search, filter, sort and page through the whole queue." },
  { icon: ShieldCheck, title: "Role-based access", text: "Permissions are enforced on the server, not only hidden in the interface." },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/login" className={buttonVariants({ variant: "secondary" })}>
          Sign in
        </Link>
      </header>
      <main>
        <section className="py-16 text-center sm:py-24">
          <h1 className="mx-auto max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Answer the right customer first
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
            DeskPilot is a support dashboard that shows what is urgent and helps your team write the reply.
          </p>
          <Link href="/dashboard" className={buttonVariants({ size: "lg", className: "mt-8" })}>
            Open the dashboard
          </Link>
        </section>
        <section aria-label="Features" className="grid gap-4 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <Card key={title}>
              <Icon aria-hidden className="size-6 text-brand-600" />
              <h2 className="mt-3 font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}
