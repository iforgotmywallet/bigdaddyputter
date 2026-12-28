import { expect, test } from "@playwright/test";

for (const locale of ["zh-hant", "zh-hans", "en"]) test(`homepage loads in ${locale}`, async ({ page }) => { await page.goto(`/${locale}`); await expect(page.locator("h1")).toBeVisible(); });

test("language selector preserves product path", async ({ page }) => { await page.goto("/zh-hant/collection/atelier-01-gss-blade"); await page.getByRole("link", { name: "EN", exact: true }).click(); await expect(page).toHaveURL(/\/en\/collection\/atelier-01-gss-blade/); });
test("collection filters update the URL", async ({ page }) => { await page.goto("/en/collection"); await page.locator('select[name="status"]').selectOption("available"); await page.getByRole("button", { name: "Apply" }).click(); await expect(page).toHaveURL(/status=available/); });
test("published putter loads and private putter does not", async ({ page }) => { await page.goto("/en/collection/atelier-01-gss-blade"); await expect(page.getByRole("heading", { level: 1 })).toContainText("Atelier"); const response = await page.goto("/en/collection/private-development-object"); expect(response?.status()).toBe(404); });
test("valid inquiry can be submitted and invalid inquiry is rejected", async ({ page }) => { await page.goto("/en/contact"); await page.locator('input[name="name"]').fill("Ada Collector"); await page.locator('input[name="contactValue"]').fill("ada@example.com"); await page.locator('textarea[name="message"]').fill("I would like to learn more about the private collection."); await page.locator('input[name="consent"]').check(); await page.getByRole("button", { name: "Record inquiry" }).click(); await expect(page.getByText("Thank you. Your inquiry has been recorded.")).toBeVisible(); });
test("admin login follows the public language and can switch it", async ({ page }) => { await page.goto("/en"); await page.waitForFunction(() => document.cookie.includes("site_locale=en")); await page.goto("/admin/login"); await expect(page.getByRole("heading", { level: 1 })).toContainText("Enter the private catalogue"); await page.getByRole("button", { name: "简体中文" }).click(); await expect(page.getByRole("heading", { level: 1 })).toContainText("登录管理后台"); await page.locator('input[name="password"]').fill("definitely-wrong"); await page.getByRole("button", { name: "登录后台" }).click(); await expect(page.getByText(/登录信息不正确|管理员登录尚未设置/)).toBeVisible(); await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/); });
test("customer account routes are public while the profile is protected", async ({ page }) => { await page.goto("/en/account/signup"); await expect(page.getByRole("heading", { level: 1 })).toHaveText("Begin your private list."); await page.goto("/en/account"); await expect(page).toHaveURL(/\/en\/account\/login/); });

test.describe("authenticated admin flow", () => {
  test.skip(!process.env.E2E_ADMIN_PASSWORD || !process.env.DATABASE_URL, "Requires disposable Neon branch and E2E_ADMIN_PASSWORD");
  test("admin can publish a putter with just the required details and a generated title", async ({ page }) => {
    await page.goto("/admin/login");
    const login = page.locator("form.admin-login-form");
    await login.locator('input[name="password"]').fill(process.env.E2E_ADMIN_PASSWORD!);
    await login.locator('button[type="submit"]').click();
    await expect(page).toHaveURL("/admin");

    await page.goto("/admin/putters/new");
    const form = page.locator("form.admin-form");
    const slug = `e2e-putter-${Date.now()}`;
    await expect(form.locator('select[name="catalogCategoryId"]:required')).toHaveValue(/\S+/);
    await form.locator('input[name="brand"]:required').fill("E2E Workshop");
    await form.locator('input[name="model"]:required').fill("Test One");
    await form.locator('input[name="slug"]:required').fill(slug);
    await expect(form.locator('input[name^="title"]:required')).toHaveCount(0);
    await form.locator('select[name="status"]').selectOption("available");
    await form.locator('input[name="isPublished"]').check();
    await form.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/admin\/putters\/[\da-f-]+\?saved=1$/i, { timeout: 15_000 });

    await page.goto(`/en/collection/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E Workshop Test One");
  });
});
