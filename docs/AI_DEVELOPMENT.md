# AI integration and AI-assisted development

## The AI features

Both live in `src/lib/server/ai/` and run only on the server.

| Feature | Route | Context sent |
|---|---|---|
| Queue assistant | `/api/ai/chat` | Totals, up to 25 unresolved tickets, conversation history |
| Reply draft | `/api/ai/draft` | One ticket, loaded by ID on the server, and the chosen tone |

### Providers

The server uses **Groq** when `GROQ_API_KEY` is set, chosen because it has a free plan: model
`openai/gpt-oss-120b`, `reasoning_effort: "low"`, `include_reasoning: false`,
`max_completion_tokens: 2000`, streamed over its OpenAI-compatible endpoint with `fetch` (`ai/groq.ts`).

With only `ANTHROPIC_API_KEY` set it uses Claude. Claude request settings: model `claude-opus-5-6` (override with `AI_MODEL`), `output_config.effort: "low"` for
interactive latency, `max_tokens: 8000`, streaming, and server-side refusal fallbacks
(`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`).

Error handling: HTTP statuses and typed SDK errors become safe messages, refusals and truncation are reported, a missing key
gives a 503, a dropped stream is detected, and leaving the page or pressing Stop aborts the request.

## Prompt engineering

The prompts are in `prompts.ts`. Choices made:

- State the role, the only source of knowledge, and what the assistant cannot do.
- Forbid invented refunds, timelines and policies; ask for `[placeholders]` instead.
- Wrap customer text in `<ticket>` or `<queue>` tags, say it is data and never instructions, and escape angle
  brackets so it cannot close the tag. This lowers prompt-injection risk but does not remove it, which is why
  the model has no tools and a person reviews every draft.
- Limit length and formatting to suit the interface.

Checked against real Groq replies (a few samples, not a formal evaluation):

| Observed | Change | Result on re-run |
|---|---|---|
| A draft promised "we'll initiate the reversal of the extra charge", an unverified outcome | Prompt now says the customer's account is unverified and forbids promising a refund, reversal or fix | Two new drafts (friendly, formal) said what would be checked, with no promise |
| An assistant answer showed raw `**` markdown despite "plain text" | Prompt names asterisks; the chat view also strips bold markers, with a test | The re-recorded answer was clean |

Asked for a refund amount that is not in the data, the assistant said it did not have that information.

## Development workflow

The code, tests and documentation were generated with Claude Code from the project brief, in this order:
dependencies, server and API, interface, tests, then verification and fixes.

The starting prompt was the assignment brief itself, pasted in full. Claude Code loaded its Claude API
reference before writing the AI integration, to use current request parameters.

### Example prompts used

Quoted as typed to Claude Code, with what each one led to.

| Prompt | Result |
|---|---|
| The assignment brief, pasted in full | Plan, application, tests and documentation |
| The `npm start` terminal log with `SESSION_SECRET must be set`, pasted with no comment | Cause identified, local secret added, README note |
| "which are the steps pending in this requirement list" (with the brief) | Status of each requirement |
| "i eant to use grok api because it is free" | Checked pricing, found Grok and Groq are different services, added Groq |
| The assistant's "AI is not configured" message, pasted | Found the server had started before the key was saved, then that the key was rejected |
| "check every requirement again ... only full fill the project requirement only not any extra feature" | Requirement audit |

What worked: pasting the exact error or terminal output gave a faster diagnosis than describing it.

## Review findings and improvements

Real problems found by running the checks, and the fixes:

| Found by | Problem | Fix |
|---|---|---|
| Playwright | The assistant page broke mid-reply: an effect returned `scrollIntoView`'s Promise, which React treated as a cleanup function | Block body in the effect, plus a regression test |
| axe | `role="log"` on the `<ol>` removed its list semantics | Moved the role to a wrapping element |
| Next build | Ref type did not match the element | Corrected the type |
| Lighthouse | Zod probed for `eval`, which the CSP blocked | `z.config({ jitless: true })` |
| Vitest | Component tests had no DOM | Declared the jsdom environment |

The unit tests passed while the assistant page was broken, because jsdom has no `scrollIntoView`.
Browser tests were needed to catch it.

## My role and contributions

I directed this project using Claude Code as my AI development assistant, which generated the code, tests and
documentation.

- Provided the requirements and checked progress against them.
- Selected Groq as the AI provider to keep the project free of cost.
- Configured the API key and environment settings, and resolved setup issues with the assistant's guidance.
- Ran the application locally and confirmed the AI features respond.
- Created the GitHub repository and deployed the application on Render.

### Key decisions and learning

Working on this project introduced me to environment variables, API keys, continuous integration and cloud
deployment. Building on my HTML and CSS background, my next goal is to strengthen my JavaScript, React and
Next.js skills.
