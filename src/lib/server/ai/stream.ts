import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { ChatMessage, StreamEvent } from "@/lib/types";
import { apiError } from "../http";
import { groqEvents } from "./groq";

export const DEFAULT_MODEL = "claude-opus-5-6";

export interface GenerateInput {
  system: string;
  messages: ChatMessage[];
  /** Used only when AI_PROVIDER=mock. */
  mockReply: string;
  signal: AbortSignal;
}

export function describeAiError(error: unknown): string {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return "The AI service rejected the server's credentials. Ask an administrator to check the API key.";
  }
  if (error instanceof Anthropic.RateLimitError) return "The AI service is busy. Wait a moment and try again.";
  if (error instanceof Anthropic.APIConnectionError) return "Could not reach the AI service. Try again.";
  return "The AI service could not complete this request. Try again.";
}

async function* mockEvents(reply: string): AsyncGenerator<StreamEvent> {
  for (const word of `[Demo mode, not AI output] ${reply}`.split(/(?<= )/)) {
    await new Promise((resolve) => setTimeout(resolve, 8));
    yield { type: "delta", text: word };
  }
  yield { type: "done" };
}

async function* modelEvents(client: Anthropic, input: GenerateInput): AsyncGenerator<StreamEvent> {
  try {
    const stream = client.beta.messages.stream(
      {
        model: process.env.AI_MODEL || DEFAULT_MODEL,
        max_tokens: 8000,
        output_config: { effort: "low" }, // interactive use: favour latency and cost
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default", // re-runs a declined request on a fallback model
        system: input.system,
        messages: input.messages,
      },
      { signal: input.signal },
    );
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        yield { type: "delta", text: event.delta.text };
      }
    }
    const message = await stream.finalMessage();
    if (message.stop_reason === "refusal") {
      yield { type: "error", message: "The AI declined this request. Try rephrasing it." };
    } else {
      yield { type: "done", truncated: message.stop_reason === "max_tokens" };
    }
  } catch (error) {
    if (input.signal.aborted) return;
    console.error("AI request failed", error instanceof Anthropic.APIError ? error.status : error);
    yield { type: "error", message: describeAiError(error) };
  }
}

/** Streams newline-delimited JSON events to the browser. */
export function streamReply(input: GenerateInput): Response {
  let events: AsyncGenerator<StreamEvent>;
  if (process.env.AI_PROVIDER === "mock") {
    events = mockEvents(input.mockReply);
  } else if (process.env.GROQ_API_KEY) {
    events = groqEvents(input);
  } else if (process.env.ANTHROPIC_API_KEY) {
    events = modelEvents(new Anthropic(), input);
  } else {
    return apiError(503, "AI is not configured on this server. Set GROQ_API_KEY or ANTHROPIC_API_KEY.");
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await events.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
    },
    async cancel() {
      await events.return(undefined);
    },
  });
  return new Response(body, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
