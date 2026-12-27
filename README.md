# DeskPilot

An AI-powered customer support dashboard built with Next.js 16, React 19, TypeScript and Tailwind CSS 4.

**Live URL:** _not deployed yet (see [Deployment](#deployment))_

![Dashboard](docs/screenshots/desktop-dashboard.png)

## Objective and users

Support teams lose time working out which ticket matters most and writing the same replies. DeskPilot is for:

- **Support agents**, who triage the queue, update tickets and draft replies.
- **Team admins**, who do the same and can also delete tickets.

## Features

- Dashboard with key figures, status, priority and category charts, and an urgent list.
- Ticket table with search, filters, sorting and pagination held in the URL.
- Create, view, update and (admins only) delete tickets, with validation in the browser and on the server.
- AI assistant that answers questions about the queue, with streamed replies and a stop button.
- AI reply drafts for a ticket in three tones, always editable and never sent automatically.
- Signed-cookie sessions, protected pages and role checks in every API route.
- Loading, empty and error states, with retry.
- Responsive layout from phone to desktop.

## Technology

Next.js (App Router, route handlers, proxy), React, TypeScript (strict), Tailwind CSS, shadcn-style components
with class-variance-authority, Zod, jose, the Anthropic SDK, Vitest, React Testing Library, Playwright and axe.

## Setup

Requires Node 22.12 or newer.

```bash
npm ci
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

| Variable | Needed | Purpose |
|---|---|---|
| `SESSION_SECRET` | Production | Signs session cookies, at least 32 characters |
| `ANTHROPIC_API_KEY` | For real AI | Server-side only |
| `AI_MODEL` | No | Defaults to `claude-opus-5-6` |
| `AI_PROVIDER` | No | `mock` gives labelled canned replies without a key |
| `DEMO_ADMIN_PASSWORD`, `DEMO_AGENT_PASSWORD` | No | Replace the public demo passwords |
| `APP_URL` | Production | Used for metadata and the sitemap |

`npm start` (after `npm run build`) runs in production mode, so `.env.local` must contain a `SESSION_SECRET`.
Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
Sign-in cookies are `Secure` in this mode: use `http://localhost:3000` or HTTPS, not a plain-HTTP network address.

Demo accounts (public on purpose): `admin@deskpilot.dev` / `demo-admin-pass` and
`agent@deskpilot.dev` / `demo-agent-pass`.

## Scripts

| Command | Does |
|---|---|
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm test` / `npm run test:coverage` | Unit and component tests |
| `npm run build` then `npm run test:e2e` | End-to-end tests against the production build |

First time only: `npx playwright install chromium`.

## API

All routes except login and health need a session.

| Route | Methods | Notes |
|---|---|---|
| `/api/auth/login`, `/api/auth/logout` | POST | Sets or clears the session cookie |
| `/api/tickets` | GET, POST | `q`, `status`, `priority`, `sort`, `order`, `page`, `pageSize` |
| `/api/tickets/{id}` | GET, PATCH, DELETE | DELETE is admin only |
| `/api/ai/chat`, `/api/ai/draft` | POST | Stream newline-delimited JSON |
| `/api/health` | GET | Reports whether AI is configured |

Errors have the shape `{ "error": { "message": "...", "details": { "field": "..." } } }`.

## Deployment

The app needs a **single long-running Node server**, because tickets are held in memory. Serverless hosting
would give each function instance its own copy of the data.

With Render (`render.yaml` is included):

1. Push this repository to GitHub.
2. In Render, choose **New > Blueprint** and select the repository.
3. Enter `ANTHROPIC_API_KEY`, and `APP_URL` as the service's public URL.
4. After it deploys, open `/api/health` (expect `"ai": "configured"`), sign in and try the assistant.

The demo passwords are public, so anyone can use the AI features on your key. Set a spend limit on the key,
or set both demo password variables.

## Limitations

- **The live AI call has not been run against the real API**, as no key was available during development.
  It is type-checked against the SDK and tested with a stubbed client. Check it after adding a key.
- Data is in memory and resets on restart. Free hosting tiers restart when idle.
- Demo authentication only: no sign-up, password reset or session revocation.
- Rate limits are per server instance. The login limit relies on a proxy-supplied IP header that a client may spoof.
- The assistant sees totals and up to 25 unresolved tickets (subject, not description).
- No dark mode and no Figma file; design documentation is in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

## More documentation

[Architecture](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) ·
[AI integration and development](docs/AI_DEVELOPMENT.md) · [Testing report](docs/TESTING_REPORT.md) ·
[Walkthrough script](docs/PRESENTATION.md)
