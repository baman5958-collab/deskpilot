import type { TicketQuery } from "./schemas";
import { PRIORITIES, STATUSES, type Paginated, type Ticket } from "./types";

function compare(a: Ticket, b: Ticket, field: TicketQuery["sort"]): number {
  switch (field) {
    case "priority":
      return PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority);
    case "status":
      return STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status);
    case "customerName":
      return a.customerName.localeCompare(b.customerName);
    case "createdAt":
      return a.createdAt.localeCompare(b.createdAt);
  }
}

export function queryTickets(tickets: Ticket[], query: TicketQuery): Paginated<Ticket> {
  const needle = query.q.toLowerCase();
  const matches = tickets.filter(
    (t) =>
      (query.status === "all" || t.status === query.status) &&
      (query.priority === "all" || t.priority === query.priority) &&
      (!needle ||
        [t.id, t.subject, t.customerName, t.customerEmail].some((v) => v.toLowerCase().includes(needle))),
  );
  const direction = query.order === "asc" ? 1 : -1;
  matches.sort((a, b) => compare(a, b, query.sort) * direction || a.id.localeCompare(b.id));

  const total = matches.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * query.pageSize;
  return { items: matches.slice(start, start + query.pageSize), page, pageSize: query.pageSize, total, totalPages };
}

export function summarize(tickets: Ticket[]) {
  const count = <K extends "status" | "priority" | "category">(key: K) =>
    tickets.reduce<Record<string, number>>((acc, t) => {
      acc[t[key]] = (acc[t[key]] ?? 0) + 1;
      return acc;
    }, {});
  const resolved = tickets.filter((t) => t.status === "resolved").length;
  return {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    urgentOpen: tickets.filter((t) => t.priority === "urgent" && t.status !== "resolved").length,
    resolutionRate: tickets.length ? Math.round((resolved / tickets.length) * 100) : 0,
    byStatus: count("status"),
    byPriority: count("priority"),
    byCategory: count("category"),
  };
}
