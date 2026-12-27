import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("protects pages and APIs from signed-out visitors", async ({ page, request }) => {
  await page.goto("/tickets?status=open");
  await expect(page).toHaveURL(/\/login\?next=/);
  expect((await request.get("/api/tickets")).status()).toBe(401);
  expect((await request.post("/api/ai/chat", { data: {} })).status()).toBe(401);
});

test("rejects a wrong password, then signs in and out", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("agent@deskpilot.dev");
  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("incorrect");
  await signIn(page);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("searches, filters, pages and creates a ticket", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Tickets", exact: true }).click();
  await expect(page.getByText(/Page 1 of/)).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page).toHaveURL(/page=2/);

  await page.getByLabel("Search").fill("no-such-ticket");
  await expect(page.getByText("No tickets match")).toBeVisible();
  await page.getByLabel("Search").fill("");
  await page.getByLabel("Priority").selectOption("urgent");
  await expect(page).toHaveURL(/priority=urgent/);
  await page.getByLabel("Priority").selectOption("all");

  await page.getByRole("button", { name: "New ticket" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Create ticket" }).click();
  await expect(dialog.getByText("Subject needs at least 5 characters")).toBeVisible();
  await dialog.getByLabel("Subject").fill("Printer integration stopped");
  await dialog.getByLabel("Description").fill("Labels no longer print after the latest update.");
  await dialog.getByLabel("Customer name").fill("Dana Lee");
  await dialog.getByLabel("Customer email").fill("dana@example.com");
  await dialog.getByRole("button", { name: "Create ticket" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("link", { name: "Printer integration stopped" })).toBeVisible();
});

test("updates a ticket and drafts a streamed reply", async ({ page }) => {
  await signIn(page);
  await page.goto("/tickets/TCK-1040");
  await page.getByLabel("Status").selectOption("resolved");
  await expect(page.getByText("Saved")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Status")).toHaveValue("resolved");
  await page.getByRole("button", { name: "Draft reply" }).click();
  await expect(page.getByText("Draft ready")).toBeVisible();
  await expect(page.getByLabel("Draft reply")).toHaveValue(/Demo mode/);
  await expect(page.getByRole("button", { name: "Delete ticket" })).toHaveCount(0);
  expect((await page.request.delete("/api/tickets/TCK-1040")).status()).toBe(403);
});

test("answers in the AI assistant", async ({ page }) => {
  await signIn(page);
  await page.goto("/assistant");
  await page.getByRole("button", { name: "What should I work on first?" }).click();
  await expect(page.getByRole("log")).toContainText("Start with the urgent ones");
});

test("lets an admin delete a ticket", async ({ page }) => {
  await signIn(page, "admin");
  await page.goto("/tickets/TCK-1001");
  await page.getByRole("button", { name: "Delete ticket" }).click();
  await page.getByRole("button", { name: "Confirm delete" }).click();
  await expect(page).toHaveURL(/\/tickets$/);
  expect((await page.request.get("/api/tickets/TCK-1001")).status()).toBe(404);
});
