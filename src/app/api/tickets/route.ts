import { createTicketSchema, fieldErrors, ticketQuerySchema } from "@/lib/schemas";
import { apiError, authorize, limited, parseBody } from "@/lib/server/http";
import { ticketStore } from "@/lib/server/store";
import { queryTickets } from "@/lib/tickets";

export async function GET(request: Request) {
  const user = await authorize(request);
  if (user instanceof Response) return user;

  const query = ticketQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) return apiError(422, "Invalid query", fieldErrors(query.error));
  return Response.json(queryTickets(ticketStore.list(), query.data));
}

export async function POST(request: Request) {
  const user = await authorize(request);
  if (user instanceof Response) return user;
  const blocked = limited(`create:${user.email}`, 20);
  if (blocked) return blocked;

  const body = await parseBody(request, createTicketSchema);
  if (body instanceof Response) return body;
  return Response.json(ticketStore.create(body), { status: 201 });
}
