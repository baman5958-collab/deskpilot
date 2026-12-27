import { chatSchema } from "@/lib/schemas";
import { ASSISTANT_SYSTEM, queueSnapshot } from "@/lib/server/ai/prompts";
import { streamReply } from "@/lib/server/ai/stream";
import { authorize, limited, parseBody } from "@/lib/server/http";
import { ticketStore } from "@/lib/server/store";
import { summarize } from "@/lib/tickets";

export const maxDuration = 60;

export async function POST(request: Request) {
  const user = await authorize(request);
  if (user instanceof Response) return user;
  const blocked = limited(`ai:${user.email}`, 15);
  if (blocked) return blocked;

  const body = await parseBody(request, chatSchema);
  if (body instanceof Response) return body;

  const tickets = ticketStore.list();
  const [first, ...rest] = body.messages;
  const stats = summarize(tickets);
  return streamReply({
    system: ASSISTANT_SYSTEM,
    messages: [{ role: "user", content: `${queueSnapshot(tickets)}\n\n${first!.content}` }, ...rest],
    mockReply: `There are ${stats.open} open tickets and ${stats.urgentOpen} unresolved urgent tickets. Start with the urgent ones.`,
    signal: request.signal,
  });
}
