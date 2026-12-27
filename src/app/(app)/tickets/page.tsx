import type { Metadata } from "next";
import { Suspense } from "react";
import { TicketList } from "@/components/tickets/ticket-list";
import { Skeleton } from "@/components/ui/feedback";
import { requireUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Tickets" };

export default async function TicketsPage() {
  await requireUser();
  return (
    <Suspense fallback={<Skeleton rows={8} />}>
      <TicketList />
    </Suspense>
  );
}
