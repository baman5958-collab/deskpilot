"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/feedback";
import { Field, Select, Textarea } from "@/components/ui/field";
import { streamAi } from "@/lib/client/stream";
import { TONES } from "@/lib/schemas";
import { titleCase } from "@/lib/utils";

export function ReplyDrafter({ ticketId }: { ticketId: string }) {
  const [tone, setTone] = useState<(typeof TONES)[number]>("friendly");
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  async function generate() {
    controller.current = new AbortController();
    setBusy(true);
    setDraft("");
    setFailure("");
    setStatus("Writing draft…");
    try {
      const { truncated } = await streamAi("/api/ai/draft", { ticketId, tone }, (chunk) => setDraft((d) => d + chunk), controller.current.signal);
      setStatus(truncated ? "Draft was cut off at the length limit." : "Draft ready. Review it before sending.");
    } catch (error) {
      if ((error as Error).name === "AbortError") setStatus("Stopped.");
      else {
        setStatus("");
        setFailure((error as Error).message);
      }
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus("Copied");
    } catch {
      setFailure("Could not copy. Select the text and copy it manually.");
    }
  }

  return (
    <Card className="space-y-4">
      <h2 className="flex items-center gap-2 font-semibold">
        <Sparkles aria-hidden className="size-4 text-brand-600" /> AI reply draft
      </h2>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Tone">
          {(p) => (
            <Select {...p} value={tone} onChange={(e) => setTone(e.target.value as typeof tone)}>
              {TONES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
            </Select>
          )}
        </Field>
        {busy ? (
          <Button variant="secondary" onClick={() => controller.current?.abort()}>Stop</Button>
        ) : (
          <Button onClick={generate}>{draft ? "Regenerate" : "Draft reply"}</Button>
        )}
        {draft && !busy && <Button variant="secondary" onClick={copy}>Copy</Button>}
      </div>
      {failure && <ErrorState message={failure} onRetry={generate} />}
      {(draft || busy) && (
        <Field label="Draft reply">
          {(p) => <Textarea {...p} rows={10} value={draft} readOnly={busy} onChange={(e) => setDraft(e.target.value)} />}
        </Field>
      )}
      <p role="status" className="text-sm text-muted">{status}</p>
    </Card>
  );
}
