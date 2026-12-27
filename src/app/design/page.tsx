import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PRIORITIES, STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Design system" };

const COLORS = [
  ["brand-600", "bg-brand-600", "#4540d6"],
  ["brand-50", "bg-brand-50", "#eef0ff"],
  ["ink", "bg-ink", "#161a2b"],
  ["muted", "bg-muted", "#555d73"],
  ["canvas", "bg-canvas", "#f6f7fb"],
  ["success-700", "bg-success-700", "#146c3f"],
  ["warning-700", "bg-warning-700", "#845209"],
  ["danger-700", "bg-danger-700", "#a81c1c"],
];

export default function DesignPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 sm:p-8">
      <Link href="/dashboard" className="text-sm text-brand-700 underline">Back to the app</Link>
      <h1 className="text-3xl font-bold">Design system</h1>
      <Card>
        <h2 className="mb-3 font-semibold">Colour</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLORS.map(([name, className, hex]) => (
            <li key={name} className="text-sm">
              <div className={`h-14 rounded-lg border border-line ${className}`} />
              <p className="mt-1 font-medium">{name}</p>
              <p className="text-muted">{hex}</p>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="space-y-2">
        <h2 className="font-semibold">Typography</h2>
        <p className="text-3xl font-bold">Page title, 30px bold</p>
        <p className="text-lg font-semibold">Section title, 18px semibold</p>
        <p>Body text, 16px</p>
        <p className="text-sm text-muted">Supporting text, 14px muted</p>
      </Card>
      <Card className="space-y-3">
        <h2 className="font-semibold">Buttons</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Card>
      <Card className="space-y-3">
        <h2 className="font-semibold">Badges</h2>
        <div className="flex flex-wrap gap-2">
          {[...STATUSES, ...PRIORITIES].map((v) => <Badge key={v} value={v} />)}
        </div>
      </Card>
    </main>
  );
}
