import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso),
  );
}

export function titleCase(value: string): string {
  return value.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

/** Only same-site relative paths, to block open redirects after login. */
export function safeNextPath(value: string | null | undefined): string {
  return value && /^\/(?![/\\])[\w\-./?=&%]*$/.test(value) ? value : "/dashboard";
}
