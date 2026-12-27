import Link from "next/link";
import { EmptyState } from "@/components/ui/feedback";

export default function NotFound() {
  return (
    <EmptyState title="Ticket not found">
      <Link href="/tickets" className="text-brand-700 underline">Back to all tickets</Link>
    </EmptyState>
  );
}
