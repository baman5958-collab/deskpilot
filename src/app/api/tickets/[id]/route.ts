import { updateTicketSchema } from "@/lib/schemas";
import { apiError, authorize, parseBody } from "@/lib/server/http";
import { ticketStore } from "@/lib/server/store";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  const user = await authorize(request);
  if (user instanceof Response) return user;
  const ticket = ticketStore.get((await params).id);
  return ticket ? Response.json(ticket) : apiError(404, "Ticket not found");
}

export async function PATCH(request: Request, { params }: Context) {
  const user = await authorize(request);
  if (user instanceof Response) return user;
  const body = await parseBody(request, updateTicketSchema);
  if (body instanceof Response) return body;
  const ticket = ticketStore.update((await params).id, body);
  return ticket ? Response.json(ticket) : apiError(404, "Ticket not found");
}

export async function DELETE(request: Request, { params }: Context) {
  const user = await authorize(request, ["admin"]);
  if (user instanceof Response) return user;
  return ticketStore.remove((await params).id) ? new Response(null, { status: 204 }) : apiError(404, "Ticket not found");
}
