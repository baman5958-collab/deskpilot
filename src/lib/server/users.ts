import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import type { User } from "@/lib/types";

/* Demo accounts. Replace with an identity provider for real customer data. */
const ACCOUNTS: (User & { envKey: string; demoPassword: string })[] = [
  { email: "admin@deskpilot.dev", name: "Alex Admin", role: "admin", envKey: "DEMO_ADMIN_PASSWORD", demoPassword: "demo-admin-pass" },
  { email: "agent@deskpilot.dev", name: "Sam Agent", role: "agent", envKey: "DEMO_AGENT_PASSWORD", demoPassword: "demo-agent-pass" },
];

const digest = (value: string) => createHash("sha256").update(value).digest();

export function verifyCredentials(email: string, password: string): User | null {
  const account = ACCOUNTS.find((a) => a.email === email);
  const expected = account ? process.env[account.envKey] || account.demoPassword : "";
  const matches = timingSafeEqual(digest(password), digest(expected));
  return account && matches ? { email: account.email, name: account.name, role: account.role } : null;
}

/** Credentials shown on the login page, only for passwords that were not overridden. */
export function publicDemoAccounts() {
  return ACCOUNTS.filter((a) => !process.env[a.envKey]).map((a) => ({
    email: a.email,
    password: a.demoPassword,
    role: a.role,
  }));
}
