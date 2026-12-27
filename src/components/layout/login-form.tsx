"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { Field, Input } from "@/components/ui/field";
import { api, ApiError } from "@/lib/client/api";
import { fieldErrors, loginSchema } from "@/lib/schemas";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setFailure("");
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setPending(true);
    try {
      await api("/api/auth/login", { method: "POST", json: parsed.data });
      router.replace(next);
      router.refresh();
    } catch (error) {
      setPending(false);
      setFailure((error as ApiError).message);
    }
  }

  return (
    <form onSubmit={submit} noValidate method="post" className="space-y-4">
      {failure && <ErrorState message={failure} />}
      <Field label="Email" error={errors.email}>
        {(props) => <Input {...props} name="email" type="email" autoComplete="username" />}
      </Field>
      <Field label="Password" error={errors.password}>
        {(props) => <Input {...props} name="password" type="password" autoComplete="current-password" />}
      </Field>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
