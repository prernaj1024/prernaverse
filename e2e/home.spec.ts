import { expect, test, type Page } from "@playwright/test";

const MIN_CANVAS = 100;

async function waitForHumanoid(page: Page) {
  await expect(page.locator("#presence")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Presenter unavailable", { exact: false })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Say hello to Prerna" })).toBeVisible({
    timeout: 45_000,
  });
  await expect(page.getByText("Loading presenter")).toHaveCount(0);

  const canvas = page.locator("canvas").first();
  await expect(canvas).toBeVisible({ timeout: 15_000 });
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThan(MIN_CANVAS);
  expect(box!.height).toBeGreaterThan(MIN_CANVAS);
}

async function gotoHome(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  await waitForHumanoid(page);
}

async function openNavIfNeeded(page: Page) {
  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole("button", { name: "Close menu" })).toBeVisible();
  }
}

test.describe("PRERNAVERSE home", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await gotoHome(page);
  });

  test("loads homepage with the 3D humanoid", async ({ page }) => {
    await expect(page).toHaveTitle(/PRERNAVERSE/);
    await expect(page.getByText("PRERNAVERSE", { exact: true }).first()).toBeVisible();
    await expect(page.locator("#presence")).toBeVisible();
    await expect(page.getByRole("button", { name: "Say hello to Prerna" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Say hello", exact: true })).toBeVisible();
    await expect(page.locator("canvas").first()).toBeVisible();
    await expect(page.locator('img[src*="/avatar/"]')).toHaveCount(0);
  });

  test("navigates through homepage sections and back", async ({ page }) => {
    await openNavIfNeeded(page);
    await page.getByRole("link", { name: "Projects", exact: true }).first().click();
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
    await expect(page).toHaveURL(/#work/);

    await openNavIfNeeded(page);
    await page.getByRole("link", { name: "About", exact: true }).first().click();
    await expect(page.getByRole("heading", { name: "About Prerna" })).toBeVisible();
    await expect(page).toHaveURL(/#about/);

    await openNavIfNeeded(page);
    await page.getByRole("link", { name: "System", exact: true }).first().click();
    await expect(page.getByRole("heading", { name: "How this site is built" })).toBeVisible();
    await expect(page).toHaveURL(/#system/);

    await openNavIfNeeded(page);
    await page.getByRole("link", { name: "Contact", exact: true }).first().click();
    await expect(page.getByRole("heading", { name: "Get in touch" })).toBeVisible();
    await expect(page.locator("#contact-name")).toBeVisible();
    await expect(page).toHaveURL(/#contact/);

    await openNavIfNeeded(page);
    await page.getByRole("link", { name: "Home", exact: true }).first().click();
    await expect(page.locator("#presence")).toBeVisible();
    await expect(page).toHaveURL(/#presence/);
    await waitForHumanoid(page);
    await expect(page.locator("input#assistant-note")).toBeVisible();
  });

  test("assistant dock accepts typing and a recorded question", async ({ page }) => {
    await expect(page.locator("input#assistant-note")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("button", { name: "Ask", exact: true })).toBeVisible();

    const chips = page.getByLabel("Suggested questions").getByRole("button");
    await expect(chips.first()).toBeVisible();
    expect(await chips.count()).toBeGreaterThan(0);

    const input = page.locator("input#assistant-note");
    const status = page.locator("#presence").getByRole("status");

    await input.fill("");
    await input.pressSequentially("Hello", { delay: 30 });
    await expect(input).toHaveValue("Hello");
    await expect(status).toContainText("Listening");

    await page.getByRole("button", { name: "Who are you?", exact: true }).click();
    await expect(status).toContainText(/Hi, I'm Prerna|Speaking|Thinking/, { timeout: 15_000 });
    await expect(page.getByRole("button", { name: "Say hello to Prerna" })).toBeVisible();
    await expect(page.locator("canvas").first()).toBeVisible();
  });

  test("opens Aakruti presentation and returns to the homepage", async ({ page }) => {
    await page.getByRole("link", { name: "Projects", exact: true }).first().click();
    await page.getByRole("button", { name: "Open Aakruti presentation" }).click();

    await expect(page.getByText("Live presentation")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Aakruti" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Back to projects" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open live demo" })).toBeVisible();
    await expect(page.getByLabel("Presentation slides")).toBeVisible();
    await expect(page.getByRole("button", { name: "Show Home" })).toBeVisible();
    await expect(page.locator("input#assistant-note")).toHaveCount(0);
    await expect(page.locator("canvas").first()).toBeVisible();

    await page.getByRole("button", { name: "Show Cart" }).click();
    await expect(page.getByRole("button", { name: "Show Cart" })).toHaveAttribute("aria-current", "true");
    await expect(page.getByText(/Cart/i).first()).toBeVisible();

    await page.getByRole("button", { name: "Back to projects" }).click();
    await expect(page.getByRole("heading", { name: "Selected work" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Open Aakruti presentation" })).toBeVisible();
    await expect(page.locator("input#assistant-note")).toBeVisible();
    await waitForHumanoid(page);
    await expect(page.locator("#presence")).toBeInViewport();
  });

  test("opens Aakruti Attendance presentation with its own slides", async ({ page }) => {
    await page.getByRole("link", { name: "Projects", exact: true }).first().click();
    await page.getByRole("button", { name: "Open Aakruti Attendance presentation" }).click();

    await expect(page.getByText("Live presentation")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Aakruti Attendance" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open live demo" })).toHaveAttribute(
      "href",
      "https://aakruti2-attendance.vercel.app/",
    );
    await expect(page.getByRole("button", { name: "Show Dashboard" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Show Home" })).toHaveCount(0);

    await page.getByRole("button", { name: "Show Salary" }).click();
    await expect(page.getByRole("button", { name: "Show Salary" })).toHaveAttribute("aria-current", "true");
    await expect(page.getByRole("img", { name: "Aakruti Attendance — Salary" })).toBeVisible();

    await page.getByRole("button", { name: "Back to projects" }).click();
    await expect(page.getByRole("button", { name: "Open Aakruti Attendance presentation" })).toBeVisible();
  });

  test("keeps presentation slides reachable on a short mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 667 });
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("link", { name: "Projects", exact: true }).first().click();
    await page.getByRole("button", { name: "Open Aakruti presentation" }).click();

    await expect(page.getByRole("button", { name: "Back to projects" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open live demo" })).toBeVisible();
    await expect(page.getByLabel("Presentation slides")).toBeInViewport();
    await expect(page.getByRole("button", { name: "Show Home" })).toBeInViewport();
    await expect(page.getByRole("button", { name: "Show Orders" })).toBeVisible();
    await expect(page.locator("input#assistant-note")).toHaveCount(0);
  });
});
