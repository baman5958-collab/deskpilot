import "server-only";
import type { ChatMessage, StreamEvent } from "@/lib/types";

/* Groq's OpenAI-compatible endpoint, called with fetch so no extra SDK is needed. */
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
export const GROQ_DEFAULT_MODEL = "openai/gpt-oss-120b";

const GENERIC = "The AI service could not complete this request. Try again.";

export function describeGroqStatus(status: number): string {
  if (status === 401 || status === 403) {
    return "The AI service rejected the server's credentials. Ask an administrator to check the API key.";
  }
  if (status === 429) return "The AI usage limit was reached. Wait a moment and try again.";
  if (status === 413) return "This conversation is too long for the AI service. Reload the page to start a new one.";
  return GENERIC;
}

interface Chunk {
  error?: unknown;
  choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
}

export async function* groqEvents(input: {
  system: string;
  messages: ChatMessage[];
  signal: AbortSignal;
}): AsyncGenerator<StreamEvent> {
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.AI_MODEL || GROQ_DEFAULT_MODEL,
        messages: [{ role: "system", content: input.system }, ...input.messages],
        stream: true,
        max_completion_tokens: 2000, // kept small for the free plan's tokens-per-minute limit
        reasoning_effort: "low",
        include_reasoning: false,
      }),
      signal: input.signal,
    });
    if (!response.ok || !response.body) {
      console.error("AI request failed", response.status);
      yield { type: "error", message: describeGroqStatus(response.status) };
      return;
    }

    // Server-sent events: "data: {json}" lines, ending with "data: [DONE]".
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finish: string | null = null;
    try {
      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (data === "[DONE]") continue;
          const chunk = JSON.parse(data) as Chunk;
          if (chunk.error) {
            yield { type: "error", message: GENERIC };
            return;
          }
          const choice = chunk.choices?.[0];
          if (choice?.delta?.content) yield { type: "delta", text: choice.delta.content };
          finish = choice?.finish_reason ?? finish;
        }
        if (done) break;
      }
    } finally {
      await reader.cancel().catch(() => {});
    }
    yield finish
      ? { type: "done", truncated: finish === "length" }
      : { type: "error", message: "The AI reply ended early. Try again." };
  } catch (error) {
    if (input.signal.aborted) return;
    console.error("AI request failed", (error as Error).name);
    yield { type: "error", message: "Could not reach the AI service. Try again." };
  }
}
