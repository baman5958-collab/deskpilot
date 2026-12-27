"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/feedback";
import { Textarea } from "@/components/ui/field";
import { streamAi } from "@/lib/client/stream";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

const SUGGESTIONS = ["What should I work on first?", "Summarise the open billing issues", "Which customers have urgent tickets?"];

/** The API accepts 20 turns starting with the user; keep the most recent ones. */
export function recentHistory(messages: ChatMessage[]): ChatMessage[] {
  const recent = messages.slice(-19).map((m) => ({ ...m, content: m.content.slice(0, 8000) }));
  return recent[0]?.role === "assistant" ? recent.slice(1) : recent;
}

/** Models sometimes add markdown bold despite the prompt, and this view shows plain text. */
const plainText = (text: string) => text.replace(/\*\*(.+?)\*\*/g, "$1");

export function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const controller = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    // Braces matter: newer browsers return a Promise here, which React would treat as a cleanup function.
    end.current?.scrollIntoView?.({ block: "nearest" });
  }, [messages]);

  async function ask(history: ChatMessage[]) {
    controller.current = new AbortController();
    setBusy(true);
    setFailure("");
    let reply = "";
    setMessages([...history, { role: "assistant", content: "" }]);
    try {
      await streamAi(
        "/api/ai/chat",
        { messages: recentHistory(history) },
        (chunk) => {
          reply += chunk;
          setMessages([...history, { role: "assistant", content: reply }]);
        },
        controller.current.signal,
      );
    } catch (error) {
      if ((error as Error).name !== "AbortError") setFailure((error as Error).message);
      if (!reply) setMessages(history);
    } finally {
      setBusy(false);
    }
  }

  function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setInput("");
    // Drop an unanswered question left over from a failed attempt.
    const answered = messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
    void ask([...answered, { role: "user", content }]);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    send(input);
  }

  return (
    <Card className="space-y-4">
      {messages.length === 0 ? (
        <div className="space-y-3 py-6 text-center">
          <p className="font-semibold">Ask about your ticket queue</p>
          <div className="flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <Button key={s} variant="secondary" size="sm" onClick={() => send(s)}>{s}</Button>
            ))}
          </div>
        </div>
      ) : (
        <div role="log" aria-label="Conversation" aria-busy={busy} tabIndex={0} className="max-h-[55dvh] overflow-y-auto">
          <ol className="space-y-3">
          {messages.map((m, i) => (
            <li key={i} className={cn("flex", m.role === "user" && "justify-end")}>
              <div className={cn("max-w-[85%] rounded-xl px-4 py-2 text-sm break-words whitespace-pre-wrap", m.role === "user" ? "bg-brand-600 text-white" : "bg-canvas")}>
                <span className="sr-only">{m.role === "user" ? "You: " : "Assistant: "}</span>
                {(m.role === "assistant" ? plainText(m.content) : m.content) || <span className="animate-pulse text-muted">Thinking…</span>}
              </div>
            </li>
          ))}
          </ol>
          <div ref={end} />
        </div>
      )}
      {failure && <ErrorState message={failure} onRetry={() => ask(messages.at(-1)?.role === "user" ? messages : messages.slice(0, -1))} />}
      <form onSubmit={submit} className="flex items-end gap-2">
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <Textarea
          id="chat-input"
          rows={2}
          maxLength={4000}
          value={input}
          placeholder="Ask a question"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send(input);
            }
          }}
        />
        {busy ? (
          <Button variant="secondary" onClick={() => controller.current?.abort()}>Stop</Button>
        ) : (
          <Button type="submit" disabled={!input.trim()}>Send</Button>
        )}
      </form>
    </Card>
  );
}
