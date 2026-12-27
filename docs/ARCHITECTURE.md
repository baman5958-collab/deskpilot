# Architecture

```mermaid
flowchart LR
  B[Browser] --> P[proxy.ts: CSP nonce, redirect if signed out]
  P --> S[Server components]
  B --> A[API route handlers]
  A --> G[authorize + Zod validation + rate limit]
  S --> R[ticketStore]
  G --> R
  G --> AI[ai/stream.ts] --> C[Groq or Claude API]
```

## Folders

```
src/
  app/            routes: (app)/ is the signed-in area, api/ the REST and AI endpoints
  components/     ui/ primitives, then layout/, tickets/, assistant/, dashboard/
  lib/            types, Zod schemas and pure query logic shared by both sides
  lib/client/     fetch wrapper and stream reader
  lib/server/     auth, store, rate limit, AI (server-only)
  proxy.ts
tests/            unit/, components/, e2e/
```

## Decisions

| Decision | Reason | Trade-off |
|---|---|---|
| Server components read data; client components only for interaction | Less JavaScript sent to the browser | Client edits call `router.refresh()` |
| One set of Zod schemas for browser and server | Validation rules cannot drift | Zod ships to the browser |
| Access checked in the proxy **and** again in each page and route | The proxy is a convenience, not the security boundary | Some repetition |
| Store behind a five-method interface | A database can replace it without touching routes | Data is not persistent yet |
| NDJSON events for streaming | Errors and truncation can be reported after streaming starts | Small custom protocol |
| URL holds table view state | Shareable, survives reload | A little more code than local state |
| Native `<dialog>` and `<select>` | Accessible keyboard behaviour without extra libraries | Less styling control |
| CSS bar charts | No chart library to download | Simple charts only |

## Patterns

Repository (`ticketStore`), variant-based components (`cva`), render-prop `Field` that wires labels and errors,
and a single `authorize` / `parseBody` pipeline for API routes.

## Security

HttpOnly SameSite cookies, HS256 session tokens, Origin checks on writes, role checks on the server,
per-request CSP nonce and security headers, open-redirect protection, constant-time password comparison,
body size and field length limits, rate limits, and no secrets in client code.
