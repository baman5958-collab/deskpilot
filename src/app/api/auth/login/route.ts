import { cookies } from "next/headers";
import { loginSchema } from "@/lib/schemas";
import { apiError, isSameOrigin, limited, parseBody } from "@/lib/server/http";
import { SESSION_COOKIE, SESSION_SECONDS, signSession } from "@/lib/server/token";
import { verifyCredentials } from "@/lib/server/users";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return apiError(403, "Cross-origin request blocked");
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const blocked = limited(`login:${ip}`, 30);
  if (blocked) return blocked;

  const body = await parseBody(request, loginSchema);
  if (body instanceof Response) return body;

  const user = verifyCredentials(body.email, body.password);
  if (!user) return apiError(401, "Email or password is incorrect");

  (await cookies()).set(SESSION_COOKIE, await signSession(user), {
    httpOnly: true,
    sameSite: "lax",
    // Browsers accept Secure cookies on http://localhost, which the e2e tests rely on.
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return Response.json({ user });
}
