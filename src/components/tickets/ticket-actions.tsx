"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/feedback";
import { Field, Select } from "@/components/ui/field";
import { api } from "@/lib/client/api";
import { PRIORITIES, STATUSES, type Ticket } from "@/lib/types";
import { titleCase } from "@/lib/utils";

export function TicketActions({ ticket, canDelete }: { ticket: Ticket; canDelete: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState({ status: ticket.status, priority: ticket.priority });
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<void>) {
    setPending(true);
    setFailure("");
    setMessage("");
    try {
      await action();
    } catch (error) {
      setFailure((error as Error).message);
    } finally {
      setPending(false);
    }
  }

  const change = (patch: Partial<typeof values>) =>
    run(async () => {
      await api(`/api/tickets/${ticket.id}`, { method: "PATCH", json: patch });
      setValues((v) => ({ ...v, ...patch }));
      setMessage("Saved");
      router.refresh();
    });

  const remove = () =>
    run(async () => {
      await api(`/api/tickets/${ticket.id}`, { method: "DELETE" });
      router.replace("/tickets");
      router.refresh();
    });

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Status">
          {(p) => (
            <Select {...p} disabled={pending} value={values.status} onChange={(e) => change({ status: e.target.value as Ticket["status"] })}>
              {STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Priority">
          {(p) => (
            <Select {...p} disabled={pending} value={values.priority} onChange={(e) => change({ priority: e.target.value as Ticket["priority"] })}>
              {PRIORITIES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
            </Select>
          )}
        </Field>
        <p role="status" className="pb-3 text-sm text-success-700">{message}</p>
        {canDelete &&
          (confirming ? (
            <div className="ml-auto flex gap-2">
              <Button variant="secondary" onClick={() => setConfirming(false)}>Cancel</Button>
              <Button variant="danger" disabled={pending} onClick={remove}>Confirm delete</Button>
            </div>
          ) : (
            <Button variant="secondary" className="ml-auto" onClick={() => setConfirming(true)}>Delete ticket</Button>
          ))}
      </div>
      {failure && <ErrorState message={failure} />}
    </Card>
  );
}
