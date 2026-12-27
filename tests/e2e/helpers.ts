import { expect, type Page } from "@playwright/test";

export async function signIn(page: Page, role: "admin" | "agent" = "agent") {
  await page.goto("/login");
  await page.getByLabel("Email").fill(`${role}@deskpilot.dev`);
  await page.getByLabel("Password").fill(`demo-${role}-pass`);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}
