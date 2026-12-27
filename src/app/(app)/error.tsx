"use client";

import { ErrorState } from "@/components/ui/feedback";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState message="This page could not be loaded." onRetry={reset} />;
}
