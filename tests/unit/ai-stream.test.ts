import { beforeEach, describe, expect, it, vi } from "vitest";

const stream = vi.fn();

vi.mock("@anthropic-ai/sdk", () => {
  class APIError extends Error { status?: number }
  class AuthenticationError extends APIError {}
  class PermissionDeniedError extends APIError {}
  class RateLimitError extends APIError {}
  class APIConnectionError extends APIError {}
  class Anthropic {
    static APIError = APIError;
    static AuthenticationError = AuthenticationError;
    static PermissionDeniedError = PermissionDeniedError;
    static RateLimitError = RateLimitError;
    static APIConnectionError = APIConnectionError;
    beta = { messages: { stream } };
  }
  return { default: Anthropic };
});

const Anthropic = (await import("@anthropic-ai/sdk")).default;
const { streamReply } = await import("@/lib/server/ai/stream");

function fakeStream(stopReason: string) {
  return {
    async *[Symbol.asyncIterator]() {
      yield { type: "content_block_delta", delta: { type: "text_delta", text: "Hello" } };
    },
    finalMessage: async () => ({ stop_reason: stopReason }),
  };
}

async function run() {
  const response = streamReply({
    system: "s", messages: [{ role: "user", content: "hi" }], mockReply: "", signal: new AbortController().signal,
  });
  return (await response.text()).trim().split("\n").map((line) => JSON.parse(line));
}

describe("model streaming", () => {
  beforeEach(() => {
    vi.stubEnv("AI_PROVIDER", "");
    vi.stubEnv("GROQ_API_KEY", "");
    vi.stubEnv("AI_MODEL", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key-not-real");
    stream.mockReset();
  });

  it("forwards text and sends the expected request", async () => {
    stream.mockReturnValue(fakeStream("end_turn"));
    expect(await run()).toEqual([{ type: "delta", text: "Hello" }, { type: "done", truncated: false }]);
    expect(stream.mock.calls[0]![0]).toMatchObject({ model: "claude-opus-5-6", system: "s", fallbacks: "default" });
  });

  it("flags truncation", async () => {
    stream.mockReturnValue(fakeStream("max_tokens"));
    expect((await run()).at(-1)).toEqual({ type: "done", truncated: true });
  });

  it("surfaces a refusal as an error", async () => {
    stream.mockReturnValue(fakeStream("refusal"));
    expect((await run()).at(-1)).toMatchObject({ type: "error" });
  });

  it("turns SDK errors into safe messages", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stream.mockImplementation(() => {
      throw new (Anthropic.RateLimitError as unknown as new (m: string) => Error)("secret detail");
    });
    const [event] = await run();
    expect(event).toEqual({ type: "error", message: "The AI service is busy. Wait a moment and try again." });
  });
});
