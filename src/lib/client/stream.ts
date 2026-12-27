import type { StreamEvent } from "@/lib/types";
import { toApiError } from "./api";

/** POSTs to an AI route and calls onText for each streamed chunk. */
export async function streamAi(
  url: string,
  payload: unknown,
  onText: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<{ truncated: boolean }> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok || !response.body) throw await toApiError(response);

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line) continue;
      const event = JSON.parse(line) as StreamEvent;
      if (event.type === "delta") onText(event.text);
      else if (event.type === "error") throw new Error(event.message);
      else return { truncated: Boolean(event.truncated) };
    }
    if (done) throw new Error("The connection dropped before the reply finished.");
  }
}
