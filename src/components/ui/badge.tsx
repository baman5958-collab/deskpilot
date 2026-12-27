import type { Priority, Status } from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";

const STYLES: Record<Status | Priority, string> = {
  open: "bg-brand-50 text-brand-700",
  pending: "bg-warning-50 text-warning-700",
  resolved: "bg-success-50 text-success-700",
  low: "bg-canvas text-muted",
  medium: "bg-brand-50 text-brand-700",
  high: "bg-warning-50 text-warning-700",
  urgent: "bg-danger-50 text-danger-700",
};

export function Badge({ value }: { value: Status | Priority }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", STYLES[value])}>
      {titleCase(value)}
    </span>
  );
}
