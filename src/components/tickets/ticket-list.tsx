"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { Field, Input, Select } from "@/components/ui/field";
import { api } from "@/lib/client/api";
import type { TicketQuery } from "@/lib/schemas";
import { PRIORITIES, STATUSES, type Paginated, type Ticket } from "@/lib/types";
import { formatDate, titleCase } from "@/lib/utils";
import { NewTicketDialog } from "./new-ticket-dialog";

const SORTS: { label: string; sort: TicketQuery["sort"]; order: TicketQuery["order"] }[] = [
  { label: "Newest first", sort: "createdAt", order: "desc" },
  { label: "Oldest first", sort: "createdAt", order: "asc" },
  { label: "Highest priority", sort: "priority", order: "desc" },
  { label: "Status", sort: "status", order: "asc" },
  { label: "Customer A to Z", sort: "customerName", order: "asc" },
];

export function TicketList() {
  const params = useSearchParams();
  const queryString = params.toString();
  const [result, setResult] = useState<{ key: string; data?: Paginated<Ticket>; error?: string }>({ key: "" });
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [reload, setReload] = useState(0);
  const [creating, setCreating] = useState(false);
  const key = `${queryString}#${reload}`;

  // The URL holds the view state, so filtered lists can be bookmarked and shared.
  const update = useCallback((changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    if (!("page" in changes)) next.delete("page");
    for (const [name, value] of Object.entries(changes)) {
      if (value && value !== "all") next.set(name, value);
      else next.delete(name);
    }
    window.history.replaceState(null, "", `?${next}`);
  }, []);

  useEffect(() => {
    if (search.trim() === (new URLSearchParams(window.location.search).get("q") ?? "")) return;
    const timer = setTimeout(() => update({ q: search.trim() }), 300);
    return () => clearTimeout(timer);
  }, [search, update]);

  useEffect(() => {
    const controller = new AbortController();
    api<Paginated<Ticket>>(`/api/tickets?${queryString}`, { signal: controller.signal })
      .then((data) => setResult({ key, data }))
      .catch((error: Error) => {
        if (error.name !== "AbortError") setResult({ key, error: error.message });
      });
    return () => controller.abort();
  }, [key, queryString]);

  const loading = result.key !== key;
  const { data, error } = result;
  const sortIndex = Math.max(
    0,
    SORTS.findIndex((s) => s.sort === params.get("sort") && s.order === (params.get("order") ?? "desc")),
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Tickets</h1>
        <Button onClick={() => setCreating(true)}>
          <Plus aria-hidden className="size-4" /> New ticket
        </Button>
      </div>

      <div role="search" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Search">
          {(props) => (
            <Input {...props} type="search" placeholder="Subject, customer or ID" maxLength={100} value={search} onChange={(e) => setSearch(e.target.value)} />
          )}
        </Field>
        <Field label="Status">
          {(props) => (
            <Select {...props} value={params.get("status") ?? "all"} onChange={(e) => update({ status: e.target.value })}>
              <option value="all">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Priority">
          {(props) => (
            <Select {...props} value={params.get("priority") ?? "all"} onChange={(e) => update({ priority: e.target.value })}>
              <option value="all">All priorities</option>
              {PRIORITIES.map((p) => <option key={p} value={p}>{titleCase(p)}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Sort by">
          {(props) => (
            <Select
              {...props}
              value={sortIndex}
              onChange={(e) => {
                const { sort, order } = SORTS[Number(e.target.value)]!;
                update({ sort, order });
              }}
            >
              {SORTS.map((s, i) => <option key={s.label} value={i}>{s.label}</option>)}
            </Select>
          )}
        </Field>
      </div>

      {loading && !data ? (
        <Skeleton rows={8} />
      ) : error && !loading ? (
        <ErrorState message={error} onRetry={() => setReload((n) => n + 1)} />
      ) : data && data.total === 0 ? (
        <EmptyState title="No tickets match">Try a different search or clear the filters.</EmptyState>
      ) : data ? (
        <div aria-busy={loading} className={loading ? "opacity-60" : undefined}>
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Support tickets</caption>
              <thead className="hidden bg-canvas text-muted md:table-header-group">
                <tr>
                  {["ID", "Subject", "Customer", "Priority", "Status", "Created"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((t) => (
                  // On small screens each row stacks into a card.
                  <tr key={t.id} className="flex flex-wrap items-center gap-2 p-4 md:table-row md:p-0">
                    <td className="whitespace-nowrap text-muted md:px-4 md:py-3">{t.id}</td>
                    <td className="order-first w-full font-medium md:w-auto md:px-4 md:py-3">
                      <Link href={`/tickets/${t.id}`} className="text-brand-700 hover:underline">{t.subject}</Link>
                    </td>
                    <td className="md:px-4 md:py-3">{t.customerName}</td>
                    <td className="md:px-4 md:py-3"><Badge value={t.priority} /></td>
                    <td className="md:px-4 md:py-3"><Badge value={t.status} /></td>
                    <td className="whitespace-nowrap text-muted md:px-4 md:py-3">{formatDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-sm text-muted">
              Page {data.page} of {data.totalPages}, {data.total} tickets
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={data.page <= 1} onClick={() => update({ page: String(data.page - 1) })}>
                Previous
              </Button>
              <Button variant="secondary" size="sm" disabled={data.page >= data.totalPages} onClick={() => update({ page: String(data.page + 1) })}>
                Next
              </Button>
            </div>
          </nav>
        </div>
      ) : null}

      {creating && <NewTicketDialog onClose={() => setCreating(false)} onCreated={() => setReload((n) => n + 1)} />}
    </>
  );
}
