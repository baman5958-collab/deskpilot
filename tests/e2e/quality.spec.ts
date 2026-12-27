import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { signIn } from "./helpers";

async function check(page: Page, name: string, project: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "no horizontal scrolling").toBeLessThanOrEqual(0);
  await page.screenshot({ path: `docs/screenshots/${project}-${name}.png`, fullPage: true });
}

test("public pages are accessible and fit the screen @responsive", async ({ page }, info) => {
  for (const [path, name] of [["/", "home"], ["/login", "login"], ["/design", "design-system"]] as const) {
    await page.goto(path);
    await check(page, name, info.project.name);
  }
});

test("app pages are accessible and fit the screen @responsive", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await signIn(page);
  await check(page, "dashboard", info.project.name);
  await page.goto("/tickets");
  await expect(page.getByRole("table")).toBeVisible();
  await check(page, "tickets", info.project.name);
  await page.goto("/tickets/TCK-1039");
  await page.getByRole("button", { name: "Draft reply" }).click();
  await expect(page.getByText("Draft ready")).toBeVisible();
  await check(page, "ticket-detail", info.project.name);
  await page.goto("/assistant");
  await page.getByRole("button", { name: "What should I work on first?" }).click();
  await expect(page.getByRole("log")).toContainText("urgent ones");
  await expect(page.getByRole("button", { name: "Send" })).toBeVisible();
  await check(page, "assistant", info.project.name);
  expect(errors, "no console or CSP errors").toEqual([]);
});

test("sends security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("'nonce-");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("the mobile menu opens and navigates @responsive", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "the menu only collapses below 1024px");
  await signIn(page);
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "Tickets" }).click();
  await expect(page.getByRole("heading", { name: "Tickets" })).toBeVisible();
});
