import { z } from "zod";
import { CATEGORIES, PRIORITIES, STATUSES } from "./types";

// Zod otherwise probes for eval support, which our Content Security Policy blocks and logs.
z.config({ jitless: true });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Enter your password").max(200),
});

export const createTicketSchema = z.object({
  subject: z.string().trim().min(5, "Subject needs at least 5 characters").max(120),
  description: z.string().trim().min(10, "Description needs at least 10 characters").max(2000),
  customerName: z.string().trim().min(2, "Enter the customer's name").max(80),
  customerEmail: z.string().trim().pipe(z.email("Enter a valid email address")),
  priority: z.enum(PRIORITIES),
  category: z.enum(CATEGORIES),
});

export const updateTicketSchema = z
  .object({ status: z.enum(STATUSES), priority: z.enum(PRIORITIES) })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, "Nothing to update");

export const SORT_FIELDS = ["createdAt", "priority", "status", "customerName"] as const;

export const ticketQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  status: z.enum([...STATUSES, "all"]).default("all"),
  priority: z.enum([...PRIORITIES, "all"]).default("all"),
  sort: z.enum(SORT_FIELDS).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

export const chatSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) }))
    .min(1)
    .max(20)
    .refine((m) => m.at(-1)?.role === "user", "The last message must be from the user")
    .refine((m) => m[0]?.role === "user", "The first message must be from the user"),
});

export const TONES = ["friendly", "formal", "concise"] as const;
export const draftSchema = z.object({
  ticketId: z.string().regex(/^TCK-\d{4,}$/),
  tone: z.enum(TONES).default("friendly"),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type TicketQuery = z.infer<typeof ticketQuerySchema>;

/** First message per field, for showing next to form inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    result[key] ??= issue.message;
  }
  return result;
}
