// Records a captioned walkthrough of a running DeskPilot server: node scripts/record-demo.mjs [baseURL]
// Start the server with a real AI key first. Writes docs/demo/walkthrough.webm.
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const size = { width: 1280, height: 720 };
const browser = await chromium.launch();
const context = await browser.newContext({ baseURL: base, viewport: size, recordVideo: { dir: "test-results/demo", size } });
const page = await context.newPage();
const pause = (seconds) => page.waitForTimeout(seconds * 1000);

async function caption(text, seconds = 4) {
  await page.evaluate((value) => {
    let box = document.getElementById("demo-caption");
    if (!box) {
      box = document.createElement("div");
      box.id = "demo-caption";
      box.style.cssText =
        "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:max-content;max-width:92%;z-index:9999;" +
        "background:#161a2b;color:#fff;padding:10px 18px;border-radius:10px;font:600 17px system-ui;text-align:center;pointer-events:none";
    }
    (document.querySelector("dialog[open]") ?? document.body).appendChild(box);
    box.textContent = value;
  }, text);
  await pause(seconds);
}

async function slide(title, points, seconds = 9) {
  const items = points.map((p) => `<li style="margin:14px 0">${p}</li>`).join("");
  await page.setContent(
    `<body style="margin:0;background:#4540d6;color:#fff;font-family:system-ui;display:grid;place-items:center;height:100vh">
     <div style="max-width:900px"><h1 style="font-size:42px">${title}</h1><ul style="font-size:24px;line-height:1.4">${items}</ul></div></body>`,
  );
  await pause(seconds);
}

async function signIn(role) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(`${role}@deskpilot.dev`);
  await page.getByLabel("Password").fill(`demo-${role}-pass`);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("heading", { name: "Dashboard" }).waitFor();
}

try {
  await slide("DeskPilot", [
    "An AI-powered customer support dashboard",
    "For support agents and team admins",
    "Goal: answer the right customer first",
  ], 6);
  await slide("Architecture", [
    "Next.js 16 App Router, React 19, TypeScript, Tailwind CSS",
    "Server components read data; client components handle interaction",
    "REST route handlers: authorize, validate with Zod, rate limit",
    "Reusable UI primitives, then layout, ticket, chat and dashboard components",
  ]);

  await page.goto("/");
  await caption("Public landing page with SEO metadata", 4);
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign in" }).click();
  await caption("Forms validate in the browser and again on the server", 4);
  await signIn("agent");
  await caption("Protected dashboard: key figures, charts and urgent tickets", 6);
  await page.mouse.wheel(0, 500);
  await pause(3);

  await page.getByRole("link", { name: "Tickets", exact: true }).click();
  await page.getByText(/Page 1 of/).waitFor();
  await caption("Tickets come from a REST API with server-side pagination", 4);
  await page.getByLabel("Search").pressSequentially("asha", { delay: 120 });
  await caption("Search, filtering and sorting are kept in the URL", 4);
  await page.getByLabel("Search").fill("");
  await page.getByLabel("Priority").selectOption("urgent");
  await caption("Filtered to urgent tickets", 3);
  await page.getByLabel("Priority").selectOption("all");
  await page.getByLabel("Sort by").selectOption({ label: "Highest priority" });
  await pause(2);
  await page.getByRole("button", { name: "Next" }).click();
  await caption("Next page", 3);
  await page.getByRole("button", { name: "New ticket" }).click();
  await page.getByRole("button", { name: "Create ticket" }).click();
  await caption("Accessible dialog with field-level errors", 4);
  await page.getByLabel("Subject").fill("Card reader stopped syncing");
  await page.getByLabel("Description").fill("Payments taken since this morning are not appearing in our reports.");
  await page.getByLabel("Customer name").fill("Dana Lee");
  await page.getByLabel("Customer email").fill("dana@example.com");
  await page.getByRole("dialog").getByRole("combobox", { name: "Priority" }).selectOption("urgent");
  await page.getByRole("button", { name: "Create ticket" }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });

  await page.goto("/tickets/TCK-1042");
  await caption("Ticket detail: agents can change status and priority", 3);
  await page.getByLabel("Status").selectOption("pending");
  await page.getByText("Saved").waitFor();
  await page.getByRole("button", { name: "Draft reply" }).scrollIntoViewIfNeeded();
  await caption("AI reply draft: Groq, openai/gpt-oss-120b, streamed from the server", 3);
  await page.getByRole("button", { name: "Draft reply" }).click();
  await page.getByText("Draft ready").waitFor({ timeout: 60_000 });
  await page.getByLabel("Draft reply").scrollIntoViewIfNeeded();
  await caption("Editable, never sent automatically. The prompt forbids promising refunds", 8);

  await page.goto("/assistant");
  await caption("AI assistant with a snapshot of the live queue", 3);
  await page.getByRole("button", { name: "What should I work on first?" }).click();
  await page.getByRole("button", { name: "Send" }).waitFor();
  await page.locator('[role="log"][aria-busy="false"]').waitFor({ timeout: 60_000 });
  await caption("Customer text is treated as data, to limit prompt injection", 8);

  await slide("AI integration", [
    "The API key stays on the server",
    "Versioned prompts in one file, with customer text escaped and tagged",
    "Streaming with stop, retry, truncation and safe error messages",
    "Groq free plan by default; Claude supported as an alternative",
  ]);

  await context.clearCookies();
  await signIn("admin");
  await page.goto("/tickets/TCK-1001");
  await caption("Admins see Delete. The API refuses agents with 403", 4);
  await page.getByRole("button", { name: "Delete ticket" }).click();
  await pause(2);
  await page.getByRole("button", { name: "Confirm delete" }).click();
  await page.getByText(/Page 1 of/).waitFor();

  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto("/dashboard");
  await caption("Responsive on phones", 3);
  await page.getByRole("button", { name: "Open menu" }).click();
  await pause(3);
  await page.setViewportSize(size);

  await slide("Quality and limits", [
    "51 unit and component tests; Playwright on desktop, tablet and phone",
    "Accessibility scans with axe; GitHub Actions workflow",
    "Limits: data is in memory, demo sign-in only, small free AI quota",
    "Built with Claude Code; bugs found by tests are documented",
  ], 10);
} finally {
  await context.close();
  await page.video().saveAs("docs/demo/walkthrough.webm");
  await browser.close();
}
