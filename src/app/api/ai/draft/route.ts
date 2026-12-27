import { draftSchema } from "@/lib/schemas";
import { DRAFT_SYSTEM, draftPrompt } from "@/lib/server/ai/prompts";
import { streamReply } from "@/lib/server/ai/stream";
import { apiError, authorize, limited, parseBody } from "@/lib/server/http";
import { ticketStore } from "@/lib/server/store";

export const maxDuration = 60;

export async function POST(request: Request) {
  const user = await authorize(request);
  if (user instanceof Response) return user;
  const blocked = limited(`ai:${user.email}`, 15);
  if (blocked) return blocked;

  const body = await parseBody(request, draftSchema);
  if (body instanceof Response) return body;
  // The ticket is loaded server-side, so the client cannot substitute its own content.
  const ticket = ticketStore.get(body.ticketId);
  if (!ticket) return apiError(404, "Ticket not found");

  return streamReply({
    system: DRAFT_SYSTEM,
    messages: [{ role: "user", content: draftPrompt(ticket, body.tone) }],
    mockReply: `Hi ${ticket.customerName.split(" ")[0]}, thanks for contacting us about "${ticket.subject}". We are looking into it. The Support Team`,
    signal: request.signal,
  });
}
