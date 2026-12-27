import { jwtVerify, SignJWT } from "jose";
import { ROLES, type User } from "@/lib/types";

export const SESSION_COOKIE = "deskpilot_session";
export const SESSION_SECONDS = 60 * 60 * 8;

function secret(): Uint8Array {
  const value = process.env.SESSION_SECRET;
  if (value && value.length >= 32) return new TextEncoder().encode(value);
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set to at least 32 characters in production");
  }
  return new TextEncoder().encode("development-only-secret-do-not-use-in-prod");
}

export function signSession(user: User, expiresIn: string | number = `${SESSION_SECONDS}s`): Promise<string> {
  return new SignJWT({ name: user.name, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.email)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret());
}

export async function verifySession(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const key = secret();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const role = ROLES.find((r) => r === payload.role);
    if (!payload.sub || !role || typeof payload.name !== "string") return null;
    return { email: payload.sub, name: payload.name, role };
  } catch {
    return null;
  }
}
