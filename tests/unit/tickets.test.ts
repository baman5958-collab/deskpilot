import { describe, expect, it } from "vitest";
import { ticketQuerySchema } from "@/lib/schemas";
import { seedTickets } from "@/lib/server/seed";
import { queryTickets, summarize } from "@/lib/tickets";

const tickets = seedTickets();
const query = (input: Record<string, string> = {}) => queryTickets(tickets, ticketQuerySchema.parse(input));

describe("queryTickets", () => {
  it("paginates, newest first by default", () => {
    const first = query();
    expect(first).toMatchObject({ page: 1, pageSize: 10, total: 42, totalPages: 5 });
    expect(first.items[0]!.createdAt > first.items[9]!.createdAt).toBe(true);
    expect(query({ page: "5" }).items).toHaveLength(2);
  });

  it("clamps a page past the end", () => {
    expect(query({ page: "99" }).page).toBe(5);
  });

  it("combines search and filters", () => {
    const result = query({ q: "ASHA", status: "open", pageSize: "50" });
    expect(result.items.every((t) => t.customerName.startsWith("Asha") && t.status === "open")).toBe(true);
  });

  it("returns an empty page when nothing matches", () => {
    expect(query({ q: "zzzz" })).toMatchObject({ items: [], total: 0, totalPages: 1 });
  });

  it("sorts priority by severity, not alphabetically", () => {
    expect(query({ sort: "priority", order: "desc" }).items[0]!.priority).toBe("urgent");
    expect(query({ sort: "priority", order: "asc" }).items[0]!.priority).toBe("low");
  });
});

describe("summarize", () => {
  it("has counts that add up", () => {
    const stats = summarize(tickets);
    expect(Object.values(stats.byStatus).reduce((a, b) => a + b)).toBe(stats.total);
  });

  it("handles an empty queue", () => {
    expect(summarize([])).toMatchObject({ total: 0, resolutionRate: 0 });
  });
});
