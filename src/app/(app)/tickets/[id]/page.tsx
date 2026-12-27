import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReplyDrafter } from "@/components/tickets/reply-drafter";
import { TicketActions } from "@/components/tickets/ticket-actions";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/server/auth";
import { ticketStore } from "@/lib/server/store";
import { formatDate, titleCase } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await params).id };
}

export default async function TicketPage({ params }: Props) {
  const user = await requireUser();
  const ticket = ticketStore.get((await params).id);
  if (!ticket) notFound();

  return (
    <>
      <Link href="/tickets" className="text-sm text-brand-700 hover:underline">← All tickets</Link>
      <h1 className="text-2xl font-bold">{ticket.subject}</h1>
      <Card>
        <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Ticket", ticket.id],
            ["Customer", `${ticket.customerName} (${ticket.customerEmail})`],
            ["Category", titleCase(ticket.category)],
            ["Created", formatDate(ticket.createdAt)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted">{label}</dt>
              <dd className="font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 border-t border-line pt-4 break-words whitespace-pre-wrap">{ticket.description}</p>
      </Card>
      <TicketActions ticket={ticket} canDelete={user.role === "admin"} />
      <ReplyDrafter ticketId={ticket.id} />
    </>
  );
}
