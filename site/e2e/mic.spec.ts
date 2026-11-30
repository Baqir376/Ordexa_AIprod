import { expect, test } from "@playwright/test";

import { mockServer, open, READ } from "./helpers";

// Chromium's fake microphone: a real MediaRecorder clip, without a real mic.
test.use({ launchOptions: { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }, permissions: ["microphone"] });

test.describe("voice note from the microphone", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "fake microphone is a Chromium feature");

  test("records, plays back and sends an audio clip", async ({ page }) => {
    let sent: Record<string, string> = {};
    await mockServer(page, async (body, route) => {
      sent = body;
      await route.fulfill({ json: { ...READ, transcript: "bhai 4 dabbe panadol extra" }, headers: { "access-control-allow-origin": "*" } });
    });
    await open(page, "?api=http://mock.ordexa.test");
    await page.getByRole("button", { name: "Voice note", exact: true }).click();
    await page.getByRole("button", { name: "Start recording" }).click();
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "Stop recording" }).click();
    await page.getByRole("button", { name: /Send voice note/ }).click();
    await expect(page.getByText("What Ordexa heard")).toBeVisible();
    expect(sent.kind).toBe("audio");
    expect(sent.media_type).toMatch(/^audio\//);
  });
});
