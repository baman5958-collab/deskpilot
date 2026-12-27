import "server-only";
import type { CreateTicketInput, UpdateTicketInput } from "@/lib/schemas";
import type { Ticket } from "@/lib/types";
import { seedTickets } from "./seed";

/*
 * In-memory repository. It sits behind this small interface so a database can
 * replace it without touching routes or pages. Data resets on restart.
 */
const globalStore = globalThis as unknown as { __tickets?: Ticket[] };

function all(): Ticket[] {
  return (globalStore.__tickets ??= seedTickets());
}

export const ticketStore = {
  list: (): Ticket[] => [...all()],
  get: (id: string): Ticket | undefined => all().find((t) => t.id === id),
  create(input: CreateTicketInput): Ticket {
    const next = Math.max(1000, ...all().map((t) => Number(t.id.slice(4)))) + 1;
    const now = new Date().toISOString();
    const ticket: Ticket = { ...input, id: `TCK-${next}`, status: "open", createdAt: now, updatedAt: now };
    all().unshift(ticket);
    return ticket;
  },
  update(id: string, patch: UpdateTicketInput): Ticket | undefined {
    const ticket = all().find((t) => t.id === id);
    if (!ticket) return undefined;
    Object.assign(ticket, patch, { updatedAt: new Date().toISOString() });
    return ticket;
  },
  remove(id: string): boolean {
    const index = all().findIndex((t) => t.id === id);
    if (index < 0) return false;
    all().splice(index, 1);
    return true;
  },
};
