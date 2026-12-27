import "server-only";
import type { z } from "zod";
import { fieldErrors } from "@/lib/schemas";
import type { Role, User } from "@/lib/types";
import { getUser } from "./auth";
import { rateLimit } from "./rate-limit";

export function apiError(status: number, message: string, details?: Record<string, string>, headers?: HeadersInit) {
  return Response.json({ error: { message, details } }, { status, headers });
}

/** Rejects cross-site writes (defence in depth on top of SameSite cookies). */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/** Authentication and authorization for API routes. */
export async function authorize(request: Request, roles?: Role[]): Promise<User | Response> {
  if (request.method !== "GET" && !isSameOrigin(request)) return apiError(403, "Cross-origin request blocked");
  const user = await getUser();
  if (!user) return apiError(401, "Sign in to continue");
  if (roles && !roles.includes(user.role)) return apiError(403, "You do not have permission to do that");
  return user;
}

export async function parseBody<S extends z.ZodType>(request: Request, schema: S): Promise<z.infer<S> | Response> {
  const text = await request.text();
  if (text.length > 100_000) return apiError(413, "Request is too large");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return apiError(400, "Request body must be valid JSON");
  }
  const result = schema.safeParse(json);
  return result.success ? result.data : apiError(422, "Check the highlighted fields", fieldErrors(result.error));
}

export function limited(key: string, limit: number, windowMs = 60_000): Response | null {
  const { allowed, retryAfter } = rateLimit(key, limit, windowMs);
  return allowed
    ? null
    : apiError(429, `Too many requests. Try again in ${retryAfter}s.`, undefined, { "Retry-After": String(retryAfter) });
}
