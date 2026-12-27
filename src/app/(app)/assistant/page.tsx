import type { Metadata } from "next";
import { Chat } from "@/components/assistant/chat";
import { requireUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "AI Assistant" };

export default async function AssistantPage() {
  await requireUser();
  return (
    <>
      <h1 className="text-2xl font-bold">AI Assistant</h1>
      <p className="text-sm text-muted">
        Answers use a snapshot of the current queue. Check important details against the ticket.
      </p>
      <Chat />
    </>
  );
}
