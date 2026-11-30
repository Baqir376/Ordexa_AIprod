import { expect, type Page, test } from "@playwright/test";

// GPU / WebGL chatter from headless browsers is not an app error
const NOISE = /WebGL|GPU|GL_|THREE\.|swiftshader|Automatic fallback|software rendering|ReadPixels|powerPreference/i;

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !NOISE.test(m.text()) && errors.push(`console: ${m.text()}`));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  return errors;
}

test.describe("landing page", () => {
  test("opens with the headline and no errors", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("WhatsApp");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("bills out");
    await page.waitForTimeout(3500); // intro + 3D scene start
    expect(errors).toEqual([]);
  });

  test("has every section the nav points to, and the CTA opens the workspace", async ({ page }) => {
    await page.goto("/");
    for (const id of ["problem", "how", "try", "evidence", "download"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
    await page.getByRole("link", { name: "Try it live" }).click();
    await expect(page).toHaveURL(/\/app\/$/);
    await expect(page.getByText("Send an order, as a shop")).toBeVisible();
  });

  test("the messy order desk tidies into draft bills and back", async ({ page }) => {
    await page.goto("/");
    await page.locator("#problem").scrollIntoViewIfNeeded();
    const tidy = page.getByRole("button", { name: /Tidy it with Ordexa/ });
    await tidy.scrollIntoViewIfNeeded();
    await tidy.click();
    await expect(page.getByText(/lines ✓/).first()).toBeVisible();
    await page.getByRole("button", { name: "Make a mess again" }).click();
    await expect(page.getByRole("button", { name: /Tidy it with Ordexa/ })).toBeVisible();
  });

  test("every internal link, image, video and download answers 200", async ({ page, request }) => {
    await page.goto("/");
    const urls = await page.evaluate(() => {
      const out = new Set<string>();
      document.querySelectorAll<HTMLElement>("a[href], img[src], video[src], video[poster]").forEach((el) => {
        for (const attr of ["href", "src", "poster"]) {
          const v = el.getAttribute(attr);
          if (v && !v.startsWith("#") && !v.startsWith("mailto:")) out.add(new URL(v, location.href).href);
        }
      });
      return [...out].filter((u) => u.startsWith(location.origin));
    });
    expect(urls.length).toBeGreaterThan(5);
    for (const u of urls) expect((await request.get(u)).status(), u).toBe(200);
  });

  test("still works with no WebGL (old laptops): a flat logo instead of 3D", async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error test stub
      HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
        return type.startsWith("webgl") ? null : orig.call(this, type as "2d", ...(rest as []));
      };
    });
    const errors = watchErrors(page);
    await page.goto("/");
    await page.waitForTimeout(2500);
    await expect(page.locator("#top svg").first()).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("skips the intro and shows the page straight away", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 2000 });
    await expect(page.getByLabel("Ordexa", { exact: true })).toHaveCount(0); // the intro's letters are gone
  });
});
