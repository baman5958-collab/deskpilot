export const STATUSES = ["open", "pending", "resolved"] as const;
export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export const CATEGORIES = ["billing", "technical", "account", "feature-request"] as const;
export const ROLES = ["admin", "agent"] as const;

export type Status = (typeof STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Category = (typeof CATEGORIES)[number];
export type Role = (typeof ROLES)[number];

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  customerName: string;
  customerEmail: string;
  status: Status;
  priority: Priority;
  category: Category;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  email: string;
  name: string;
  role: Role;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type StreamEvent =
  | { type: "delta"; text: string }
  | { type: "done"; truncated?: boolean }
  | { type: "error"; message: string };
