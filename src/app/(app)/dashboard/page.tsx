import type { Metadata } from "next";
import Link from "next/link";
import { Breakdown } from "@/components/dashboard/breakdown";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { requireUser } from "@/lib/server/auth";
import { ticketStore } from "@/lib/server/store";
import { summarize } from "@/lib/tickets";
import { CATEGORIES, PRIORITIES, STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await requireUser();
  const tickets = ticketStore.list();
  const stats = summarize(tickets);
  const urgent = tickets.filter((t) => t.priority === "urgent" && t.status !== "resolved").slice(0, 5);
  const metrics = [
    ["Total tickets", stats.total],
    ["Open", stats.open],
    ["Urgent, unresolved", stats.urgentOpen],
    ["Resolution rate", `${stats.resolutionRate}%`],
  ] as const;

  return (
    <>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map(([label, value]) => (
          <Card key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-3xl font-bold tabular-nums">{value}</dd>
          </Card>
        ))}
      </dl>
      <div className="grid gap-4 md:grid-cols-3">
        <Breakdown title="By status" data={stats.byStatus} order={STATUSES} />
        <Breakdown title="By priority" data={stats.byPriority} order={PRIORITIES} />
        <Breakdown title="By category" data={stats.byCategory} order={CATEGORIES} />
      </div>
      <section aria-labelledby="urgent-heading" className="space-y-3">
        <h2 id="urgent-heading" className="text-lg font-semibold">
          Needs attention
        </h2>
        {urgent.length === 0 ? (
          <EmptyState title="Nothing urgent right now" />
        ) : (
          <Card className="divide-y divide-line p-0">
            {urgent.map((t) => (
              <Link key={t.id} href={`/tickets/${t.id}`} className="flex flex-wrap items-center gap-3 p-4 hover:bg-brand-50">
                <span className="text-sm text-muted">{t.id}</span>
                <span className="min-w-0 flex-1 basis-48 font-medium">{t.subject}</span>
                <Badge value={t.status} />
              </Link>
            ))}
          </Card>
        )}
      </section>
    </>
  );
}
