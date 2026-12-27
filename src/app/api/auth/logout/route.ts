import { cookies } from "next/headers";
import { apiError, isSameOrigin } from "@/lib/server/http";
import { SESSION_COOKIE } from "@/lib/server/token";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return apiError(403, "Cross-origin request blocked");
  (await cookies()).delete(SESSION_COOKIE);
  return new Response(null, { status: 204 });
}
