# DeskPilot

An AI-powered customer support dashboard built with Next.js 16, React 19, TypeScript and Tailwind CSS 4.

**Repository:** https://github.com/baman5958-collab/deskpilot ·
![CI](https://github.com/baman5958-collab/deskpilot/actions/workflows/ci.yml/badge.svg)

**Live URL:** https://deskpilot-1y0y.onrender.com (free plan: the first visit after a quiet spell is slow)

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
with class-variance-authority, Zod, jose, the Groq API (or the Anthropic SDK), Vitest, React Testing Library, Playwright and axe.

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
| `GROQ_API_KEY` | For real AI | Server-side only. Free plan; used if both keys are set |
| `ANTHROPIC_API_KEY` | Alternative | Server-side only, paid |
| `AI_MODEL` | No | Defaults to `openai/gpt-oss-120b` (Groq) or `claude-opus-5-6` |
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
3. Enter `GROQ_API_KEY`, and `APP_URL` as the service's public URL.
4. After it deploys, open `/api/health` (expect `"ai": "configured"`), sign in and try the assistant.

The demo passwords are public, so anyone can use the AI features on your key and use up its quota. Set both demo
password variables if that matters.

## Limitations

- Groq has been tried locally with a handful of requests, not formally evaluated. **The Claude option has not
  been run against its real API.**
- Groq's free plan is small (reported as 10 requests a minute, 100 a day and 8,000 tokens a minute for the
  default model), so long conversations or repeated use will hit the limit.
- Data is in memory and resets on restart. Free hosting tiers restart when idle.
- Demo authentication only: no sign-up, password reset or session revocation.
- Rate limits are per server instance. The login limit relies on a proxy-supplied IP header that a client may spoof.
- The assistant sees totals and up to 25 unresolved tickets (subject, not description).
- No dark mode and no Figma file; design documentation is in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

## Demo video

[docs/demo/walkthrough.webm](docs/demo/walkthrough.webm) (about 2 minutes, captioned, recorded locally with real
Groq replies). Re-record with `node scripts/record-demo.mjs` against a running server.

## More documentation

[Architecture](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) ·
[AI integration and development](docs/AI_DEVELOPMENT.md) · [Testing report](docs/TESTING_REPORT.md) ·
[Walkthrough script](docs/PRESENTATION.md)
