import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@/lib/types";

const getUser = vi.fn<() => Promise<User | null>>();
vi.mock("@/lib/server/auth", () => ({ getUser: () => getUser() }));

const { GET, POST } = await import("@/app/api/tickets/route");
const item = await import("@/app/api/tickets/[id]/route");
const draft = await import("@/app/api/ai/draft/route");

const agent: User = { email: "agent@x.dev", name: "Agent", role: "agent" };
const admin: User = { email: "admin@x.dev", name: "Admin", role: "admin" };
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const request = (path: string, method = "GET", body?: unknown, headers: Record<string, string> = {}) =>
  new Request(`http://localhost${path}`, {
    method,
    headers: { host: "localhost", ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

describe("ticket API", () => {
  beforeEach(() => getUser.mockResolvedValue(agent));

  it("requires a session", async () => {
    getUser.mockResolvedValue(null);
    expect((await GET(request("/api/tickets"))).status).toBe(401);
    expect((await item.DELETE(request("/api/tickets/TCK-1042", "DELETE"), ctx("TCK-1042"))).status).toBe(401);
  });

  it("validates query parameters", async () => {
    expect((await GET(request("/api/tickets?pageSize=1000"))).status).toBe(422);
  });

  it("reports field errors and bad JSON", async () => {
    const invalid = await POST(request("/api/tickets", "POST", { subject: "x" }));
    expect(invalid.status).toBe(422);
    expect((await invalid.json()).error.details).toHaveProperty("subject");
    expect((await POST(request("/api/tickets", "POST", "{oops"))).status).toBe(400);
  });

  it("blocks cross-origin writes", async () => {
    const response = await POST(request("/api/tickets", "POST", {}, { origin: "https://evil.example" }));
    expect(response.status).toBe(403);
  });

  it("lets only admins delete", async () => {
    const forbidden = await item.DELETE(request("/api/tickets/TCK-1042", "DELETE"), ctx("TCK-1042"));
    expect(forbidden.status).toBe(403);
    getUser.mockResolvedValue(admin);
    const allowed = await item.DELETE(request("/api/tickets/TCK-1042", "DELETE"), ctx("TCK-1042"));
    expect(allowed.status).toBe(204);
    expect((await item.GET(request("/api/tickets/TCK-1042"), ctx("TCK-1042"))).status).toBe(404);
  });
});

describe("AI draft API", () => {
  beforeEach(() => getUser.mockResolvedValue(agent));
  const post = (body: unknown) => draft.POST(request("/api/ai/draft", "POST", body));

  it("says clearly when no key is configured", async () => {
    vi.stubEnv("AI_PROVIDER", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GROQ_API_KEY", "");
    const response = await post({ ticketId: "TCK-1041" });
    expect(response.status).toBe(503);
  });

  it("streams labelled output in mock mode", async () => {
    vi.stubEnv("AI_PROVIDER", "mock");
    const text = await (await post({ ticketId: "TCK-1041" })).text();
    const events = text.trim().split("\n").map((line) => JSON.parse(line));
    expect(events.at(-1)).toEqual({ type: "done" });
    expect(events.map((e) => e.text ?? "").join("")).toContain("[Demo mode, not AI output]");
  });

  it("returns 404 for an unknown ticket", async () => {
    expect((await post({ ticketId: "TCK-9999" })).status).toBe(404);
  });
});
