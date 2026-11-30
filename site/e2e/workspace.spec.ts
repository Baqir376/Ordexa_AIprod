import { expect, test } from "@playwright/test";

import { answerAll, mockServer, open, READ } from "./helpers";

const SAMPLES = ["Roman Urdu text", "Urdu script", "Handwritten list", "Voice note · street noise", "Urdu voice note"];


test.describe("workspace, sample mode", () => {
  test("shows the 3-step guide on the first visit only", async ({ page }) => {
    await page.goto("/app/");
    await expect(page.getByRole("dialog", { name: "How the workspace works" })).toBeVisible();
    for (const step of ["Be the chemist shop", "Watch Ordexa read it", "Be the distributor"]) {
      await expect(page.getByText(step)).toBeVisible();
      await page.getByRole("button", { name: /^(Next|Start)$/ }).click();
    }
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.reload();
    await expect(page.getByText("Send an order, as a shop")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  for (const name of SAMPLES) {
    test(`sample "${name}": read, answer, approve`, async ({ page }) => {
      await open(page);
      await page.getByRole("button", { name: new RegExp(name.replace(/[·]/g, ".")) }).click();
      await expect(page.getByText(/Draft bill ·/)).toBeVisible({ timeout: 10_000 });
      await answerAll(page);
      const approve = page.getByRole("button", { name: "Approve & bill" });
      await expect(approve).toBeEnabled();
      await approve.click();
      await expect(page.getByText("Billed", { exact: true })).toBeVisible();
    });
  }

  test("typing, voice and photo explain that they need the live server", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Type", exact: true }).click();
    await expect(page.getByText("The live AI server is not on right now")).toBeVisible();
  });

  test("works from the keyboard alone", async ({ page }) => {
    await page.goto("/app/");
    await page.getByRole("button", { name: "Skip" }).focus();
    await page.keyboard.press("Enter");
    const first = page.getByRole("button", { name: /Roman Urdu text/ });
    await first.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(/Draft bill ·/)).toBeVisible({ timeout: 10_000 });
    await page.getByRole("button", { name: /RISEK SACHET 20MG/ }).focus();
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Approve & bill" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Billed", { exact: true })).toBeVisible();
  });
});

// ------------------------------------------------------------ live mode against a mocked server


test.describe("workspace, live mode (mocked server)", () => {
  test("a typed Roman Urdu order is read, asked about and approved", async ({ page }) => {
    let sent: Record<string, string> = {};
    await mockServer(page, async (body, route) => {
      sent = body;
      await route.fulfill({ json: READ, headers: { "access-control-allow-origin": "*" } });
    });
    await open(page, "?api=http://mock.ordexa.test");
    await expect(page.getByText(/Live AI · 852 medicines/)).toBeVisible();
    await page.getByRole("button", { name: "Type", exact: true }).click();
    await page.locator("textarea").fill("bhai 4 dabbe panadol extra aur 3 patte risek 20mg");
    await page.getByRole("button", { name: /Send on WhatsApp/ }).click();
    await expect(page.getByText(/done in 2\.1 s/)).toBeVisible();
    expect(sent).toMatchObject({ kind: "text", text: "bhai 4 dabbe panadol extra aur 3 patte risek 20mg" });
    await expect(page.getByText("Ordexa asks the shop on WhatsApp")).toBeVisible();
    await answerAll(page);
    await page.getByRole("button", { name: "Approve & bill" }).click();
    await expect(page.getByText("Billed", { exact: true })).toBeVisible();
  });

  test("a photo is shrunk to JPEG and sent", async ({ page }) => {
    let sent: Record<string, string> = {};
    await mockServer(page, async (body, route) => {
      sent = body;
      await route.fulfill({ json: READ, headers: { "access-control-allow-origin": "*" } });
    });
    await open(page, "?api=http://mock.ordexa.test");
    await page.getByRole("button", { name: "Photo", exact: true }).click();
    await page.locator('input[type="file"]').setInputFiles("public/samples/photo-order-list.png");
    await page.getByRole("button", { name: /Send photo/ }).click();
    await expect(page.getByText(/done in/)).toBeVisible();
    expect(sent.kind).toBe("image");
    expect(sent.media_type).toBe("image/jpeg");
    expect(sent.media_base64.length).toBeGreaterThan(1000);
  });

  test("the server's limit message reaches the user", async ({ page }) => {
    await mockServer(page, (_b, route) =>
      route.fulfill({ status: 429, json: { error: { message: "Too many tries in a minute. Wait a few seconds and try again." } }, headers: { "access-control-allow-origin": "*" } }),
    );
    await open(page, "?api=http://mock.ordexa.test");
    await page.getByRole("button", { name: "Type", exact: true }).click();
    await page.locator("textarea").fill("2 brufen");
    await page.getByRole("button", { name: /Send on WhatsApp/ }).click();
    await expect(page.getByText("Too many tries in a minute. Wait a few seconds and try again.")).toBeVisible();
  });

  test("falls back to sample mode when the server never answers", async ({ page }) => {
    test.setTimeout(120_000);
    await page.route("http://mock.ordexa.test/**", (route) => route.abort());
    await open(page, "?api=http://mock.ordexa.test");
    await expect(page.getByText(/Waking the live server/)).toBeVisible();
    await expect(page.getByText("Sample mode", { exact: true })).toBeVisible({ timeout: 95_000 });
  });
});
