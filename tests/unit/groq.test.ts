import { beforeEach, describe, expect, it, vi } from "vitest";
import { streamReply } from "@/lib/server/ai/stream";

/** Server-sent events split at awkward points, to prove partial lines are buffered. */
function sse(...parts: string[]) {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(controller) {
        parts.forEach((p) => controller.enqueue(encoder.encode(p)));
        controller.close();
      },
    }),
  );
}

const chunk = (content: string | null, finish: string | null = null) =>
  `data: ${JSON.stringify({ choices: [{ delta: content === null ? {} : { content }, finish_reason: finish }] })}\n\n`;

async function run(upstream: Response) {
  const fetchMock = vi.fn().mockResolvedValue(upstream);
  vi.stubGlobal("fetch", fetchMock);
  const response = streamReply({
    system: "rules", messages: [{ role: "user", content: "hi" }], mockReply: "", signal: new AbortController().signal,
  });
  const events = (await response.text()).trim().split("\n").map((line) => JSON.parse(line));
  return { events, fetchMock };
}

describe("Groq streaming", () => {
  beforeEach(() => {
    vi.stubEnv("AI_PROVIDER", "");
    vi.stubEnv("AI_MODEL", "");
    vi.stubEnv("GROQ_API_KEY", "test-key-not-real");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("forwards text and sends the system prompt first", async () => {
    const first = chunk("Hel");
    const { events, fetchMock } = await run(
      sse(first.slice(0, 10), first.slice(10), chunk("lo"), chunk(null, "stop"), "data: [DONE]\n\n"),
    );
    expect(events).toEqual([
      { type: "delta", text: "Hel" },
      { type: "delta", text: "lo" },
      { type: "done", truncated: false },
    ]);
    const body = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(body).toMatchObject({ model: "openai/gpt-oss-120b", stream: true, include_reasoning: false });
    expect(body.messages[0]).toEqual({ role: "system", content: "rules" });
  });

  it("flags truncation", async () => {
    const { events } = await run(sse(chunk("a"), chunk(null, "length")));
    expect(events.at(-1)).toEqual({ type: "done", truncated: true });
  });

  it("reports a stream that stops without finishing", async () => {
    const { events } = await run(sse(chunk("a")));
    expect(events.at(-1)).toMatchObject({ type: "error" });
  });

  it.each([
    [401, "credentials"],
    [429, "usage limit"],
    [413, "too long"],
    [500, "could not complete"],
  ])("explains HTTP %i without leaking the response", async (status, text) => {
    const { events } = await run(new Response("secret upstream detail", { status }));
    expect(events).toEqual([{ type: "error", message: expect.stringContaining(text) }]);
    expect(JSON.stringify(events)).not.toContain("secret");
  });
});
