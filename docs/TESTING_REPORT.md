# Testing report

Run locally on 27 and 28 December 2026: Windows 10, Node 24. On 27 December a fresh clone also passed `npm ci`, typecheck, lint, tests,
build and Playwright.

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run lint` | Pass, no warnings |
| Vitest and React Testing Library | 51 of 51 pass, 7 files |
| Production build | Pass |
| Playwright (desktop, 768px tablet, Pixel 7 emulation) | 15 pass, 1 skipped (menu test on desktop) |
| axe, WCAG 2.0/2.1 A and AA, on tested pages | No violations |
| Horizontal overflow on tested pages | None |
| `npm audit` | 0 vulnerabilities |

## Continuous integration

The GitHub Actions workflow passed on its first run (28 December 2026):
[run 52160427963](https://github.com/baman5958-collab/deskpilot/actions/runs/52160427963).

## Coverage

Unit and component tests only: 62.9% of statements and 66.3% of lines.
Login, logout, the app shell, the reply drafter and the new-ticket dialog are low or zero there
and are exercised by Playwright. Run `npm run test:coverage` for current figures.

## End-to-end workflows

Signed-out access is blocked; wrong password, sign in and sign out; search, filter, pagination and ticket
creation; status update and streamed reply draft; agent refused deletion; assistant reply; admin deletion;
security headers; mobile menu.

## Lighthouse 13.9.1 (local production build)

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.8 s | 50 ms | 0 |
| `/login` | 100 | 100 | 100 | 100 | 0.8 s | 80 ms | 0 |

A local server has no real network delay, so expect different figures on the deployed site.

## Deployed site (28 December 2026)

Checked at https://deskpilot-1y0y.onrender.com:

- Health reports AI configured; CSP, HSTS and frame headers present.
- Signed-out page requests redirect and API requests get 401; wrong password 401; agent delete 403; cross-origin
  write 403; invalid input 422.
- Sign-in, filtering, pagination, create, view, update and admin delete work.
- One real AI reply draft and one assistant answer completed (about 1 second each).
- Home, login, dashboard, tickets and assistant at 1280, 768 and 390px: no console errors, axe violations or
  horizontal overflow.

| Lighthouse, live | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.2 s | 90 ms | 0 |
| `/login` | 97 | 100 | 100 | 100 | 1.2 s | 190 ms | 0 |

![Live dashboard](screenshots/live-dashboard.png)

## Screenshots

The end-to-end run writes them to [screenshots/](screenshots).

## Not tested

- The real Claude API. Groq was sampled by hand (see AI_DEVELOPMENT.md); automated tests use mock or stubbed replies.
- Firefox, Safari, physical devices and screen readers.

One `npm test` run failed to start all suites ("failed to find the current suite"). Later runs passed and the
cause was not reproduced.
