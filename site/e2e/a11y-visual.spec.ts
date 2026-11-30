import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

/** WCAG 2.1 A/AA checks with axe-core; serious and critical problems fail the test, the rest are attached. */
async function audit(page: Page, name: string) {
  const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  await test.info().attach(`axe-${name}.json`, { body: JSON.stringify(res.violations, null, 1), contentType: "application/json" });
  const bad = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
}

test.describe("accessibility (axe-core)", () => {
  test("landing page", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(3500);
    await audit(page, "landing");
  });

  test("workspace guide dialog", async ({ page }) => {
    await page.goto("/app/");
    await expect(page.getByRole("dialog")).toBeVisible();
    await audit(page, "guide");
  });

  test("workspace with a draft bill", async ({ page }) => {
    await page.goto("/app/");
    await page.getByRole("button", { name: "Skip" }).click();
    await page.getByRole("button", { name: /Roman Urdu text/ }).click();
    await expect(page.getByText(/Draft bill ·/)).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(1200);
    await audit(page, "workspace");
  });
});

test.describe("visual regression @visual", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("workspace", async ({ page }) => {
    await page.goto("/app/");
    await page.getByRole("button", { name: "Skip" }).click();
    await page.waitForTimeout(1200);
    await expect(page).toHaveScreenshot("workspace.png");
  });

  test("workspace with the Roman Urdu draft", async ({ page }) => {
    await page.goto("/app/");
    await page.getByRole("button", { name: "Skip" }).click();
    await page.getByRole("button", { name: /Roman Urdu text/ }).click();
    await expect(page.getByText(/Draft bill ·/)).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(2500);
    await expect(page).toHaveScreenshot("workspace-draft.png");
  });
});
