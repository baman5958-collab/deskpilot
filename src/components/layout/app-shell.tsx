"use client";

import { Bot, LayoutDashboard, LogOut, Menu, Palette, Ticket, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client/api";
import type { User } from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";
import { Logo } from "./logo";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/design", label: "Design system", icon: Palette },
];

export function AppShell({ user, children }: { user: User; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    try {
      await api("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">
        Skip to content
      </a>
      <header className="border-b border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between p-4">
          <Logo href="/dashboard" />
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls="main-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </Button>
        </div>
        <div id="main-menu" className={cn("px-3 pb-4 lg:flex lg:flex-1 lg:flex-col", !open && "hidden lg:flex")}>
          <nav aria-label="Main">
            <ul className="space-y-1">
              {LINKS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium",
                        active ? "bg-brand-50 text-brand-700" : "text-muted hover:bg-canvas hover:text-ink",
                      )}
                    >
                      <Icon aria-hidden className="size-4" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-4 border-t border-line pt-4 lg:mt-auto">
            <p className="px-3 text-sm font-semibold">{user.name}</p>
            <p className="px-3 text-xs text-muted">{titleCase(user.role)}</p>
            <Button variant="ghost" size="sm" className="mt-2 w-full justify-start" onClick={signOut}>
              <LogOut aria-hidden className="size-4" /> Sign out
            </Button>
            {error && (
              <p role="alert" className="px-3 text-sm text-danger-700">
                {error}
              </p>
            )}
          </div>
        </div>
      </header>
      <main id="main" className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-6">{children}</div>
      </main>
    </div>
  );
}
