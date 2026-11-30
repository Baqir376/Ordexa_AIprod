import { type Page, type Route } from "@playwright/test";

export async function open(page: Page, query = "") {
  await page.goto(`/app/${query}`);
  await page.getByRole("button", { name: "Skip" }).click(); // first-visit guide
}


/** answer every "Which one?" line with its first option, as the shop would */
export async function answerAll(page: Page) {
  for (let k = 0; k < 6; k++) {
    const line = page.locator("div.rounded-xl", { has: page.getByText("Which one?", { exact: true }) }).last();
    if (!(await line.count())) return;
    await line.locator('button[data-cursor="Pick"]').first().click();
  }
}

export const READ = {
  status: "needs_review",
  model: "groq:openai/gpt-oss-120b",
  transcript: null,
  questions: ["'risek 20mg' mein se konsa chahiye? Number likh dein:\n1) RISEK SACHET 20MG\n2) Risek 20mg Capsules"],
  warnings: [],
  steps: [],
  elapsed_ms: 2100,
  lines: [
    { qty: 4, unit: "box", heard: "panadol extra", readAs: null, ambiguous: false, product: "Panadol Extra Tablets", price: 620, score: 0.92, options: [{ name: "Panadol Extra Tablets", score: 0.92, price: 620 }] },
    { qty: 3, unit: "strip", heard: "risek 20mg", readAs: null, ambiguous: true, product: null, price: null, score: null, options: [{ name: "RISEK SACHET 20MG", score: 0.9, price: 300 }, { name: "Risek 20mg Capsules", score: 0.89, price: 510 }] },
  ],
};


export async function mockServer(page: Page, onPost: (body: Record<string, string>, route: Route) => Promise<void>) {
  await page.route("http://mock.ordexa.test/**", async (route) => {
    const req = route.request();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    if (req.method() === "GET") return route.fulfill({ json: { enabled: true, business: "Demo Pharma Distributors", products: 852 }, headers: cors });
    return onPost(req.postDataJSON(), route);
  });
}
