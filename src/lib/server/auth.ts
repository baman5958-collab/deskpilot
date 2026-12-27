import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@/lib/types";
import { SESSION_COOKIE, verifySession } from "./token";

export async function getUser(): Promise<User | null> {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** For pages. Every protected page checks for itself, not only the proxy. */
export async function requireUser(): Promise<User> {
  return (await getUser()) ?? redirect("/login");
}
