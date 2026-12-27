"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { api, ApiError } from "@/lib/client/api";
import { createTicketSchema, fieldErrors } from "@/lib/schemas";
import { CATEGORIES, PRIORITIES } from "@/lib/types";
import { titleCase } from "@/lib/utils";

/** Native <dialog> gives focus trapping and Escape handling without a library. */
export function NewTicketDialog({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal?.();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = createTicketSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setFailure("");
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setPending(true);
    try {
      await api("/api/tickets", { method: "POST", json: parsed.data });
      onCreated();
      onClose();
    } catch (error) {
      const apiError = error as ApiError;
      setErrors(apiError.details ?? {});
      setFailure(apiError.message);
      setPending(false);
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="new-ticket-title"
      className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-xl border border-line p-6 text-ink backdrop:bg-ink/40"
    >
      <h2 id="new-ticket-title" className="mb-4 text-xl font-bold">New ticket</h2>
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && <ErrorState message={failure} />}
        <Field label="Subject" error={errors.subject}>
          {(p) => <Input {...p} name="subject" maxLength={120} />}
        </Field>
        <Field label="Description" error={errors.description}>
          {(p) => <Textarea {...p} name="description" rows={3} maxLength={2000} />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Customer name" error={errors.customerName}>
            {(p) => <Input {...p} name="customerName" maxLength={80} />}
          </Field>
          <Field label="Customer email" error={errors.customerEmail}>
            {(p) => <Input {...p} name="customerEmail" type="email" />}
          </Field>
          <Field label="Priority">
            {(p) => (
              <Select {...p} name="priority" defaultValue="medium">
                {PRIORITIES.map((v) => <option key={v} value={v}>{titleCase(v)}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Category">
            {(p) => (
              <Select {...p} name="category" defaultValue="technical">
                {CATEGORIES.map((v) => <option key={v} value={v}>{titleCase(v)}</option>)}
              </Select>
            )}
          </Field>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create ticket"}</Button>
        </div>
      </form>
    </dialog>
  );
}
