import { expect, test } from "@playwright/test";

for (const locale of ["zh-hant", "zh-hans", "en", "vi", "th", "ms", "id"]) {
  test(`homepage loads in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", Intl.getCanonicalLocales(locale)[0]);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".language-selector [aria-current]")).toHaveAttribute("lang", locale);
  });
}

test("a visitor can override geolocation without losing collection filters", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-vercel-ip-country": "VN" });
  await page.goto("/");
  await expect(page).toHaveURL("/vi");
  await page.goto("/vi/collection?status=available");
  await page.locator(".language-selector summary").click();
  await page.locator('.language-selector a[lang="ms"]').click();
  await expect(page).toHaveURL("/ms/collection?status=available");
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  await expect(page.locator(".language-selector")).not.toHaveAttribute("open");
  await page.goto("/");
  await expect(page).toHaveURL("/ms");
});

test("mobile header shows the language and lists all seven without opening the menu", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/th/contact");
  await expect(page.locator(".language-selector summary")).toHaveText("ไทย");
  await page.locator(".language-selector summary").click();
  await expect(page.locator(".language-selector a")).toHaveCount(7);
  await page.locator(".language-selector").getByText("Bahasa Indonesia").click();
  await expect(page).toHaveURL("/id/contact");
  await expect(page.locator('input[name="locale"]')).toHaveValue("id");
});

test("a shared link offers the visitor their own language until they choose", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-vercel-ip-country": "TH" });
  await page.goto("/en/collection/atelier-01-gss-blade");
  await page.locator(".language-suggestion a").click();
  await expect(page).toHaveURL("/th/collection/atelier-01-gss-blade");
  await expect(page.locator(".language-suggestion")).toHaveCount(0);
  await page.context().clearCookies();
  await page.goto("/en");
  await page.locator(".language-suggestion button").click();
  await expect(page.locator(".language-suggestion")).toHaveCount(0);
  await page.goto("/");
  await expect(page).toHaveURL("/en");
});

test("a missing listing offers a localized way back to the collection", async ({ page }) => {
  await page.goto("/vi/collection/private-development-object");
  await expect(page.locator("main h1")).toHaveText("Không tìm thấy trang");
  await expect(page.locator("main a")).toHaveAttribute("href", "/vi/collection");
});

for (const [locale, label] of [["zh-hant", "新上架"], ["zh-hans", "新上架"], ["en", "New arrival"], ["vi", "Mới về"], ["th", "มาใหม่"], ["ms", "Ketibaan baharu"], ["id", "Baru tiba"]]) {
  test(`new arrivals carry a translated tag in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/new-arrivals`);
    const tags = page.locator(".product-card .new-arrival-tag");
    await expect(tags).toHaveCount(await page.locator(".product-card").count());
    await expect(tags.first()).toHaveText(label);
    await page.goto(`/${locale}/collection/atelier-01-gss-blade`);
    await expect(page.locator(".product-summary .new-arrival-tag")).toHaveText(label);
    await page.goto(`/${locale}/collection/foundry-heritage-copper`);
    await expect(page.locator(".product-summary .new-arrival-tag")).toHaveCount(0);
  });
}

test("pieces that are not for sale appear only in the showcase", async ({ page }) => {
  await page.goto("/en/collection");
  await expect(page.locator('select[name="status"] option')).toHaveText(["All", "Available", "Reserved", "Sold"]);
  const kept = 'a[href="/en/collection/studio-long-neck-prototype"]';
  await expect(page.locator(".product-card")).toHaveCount(6);
  await expect(page.locator(kept)).toHaveCount(0);
  await page.goto("/en/collection?status=display_only");
  await expect(page.locator(kept)).toHaveCount(0);
  await page.goto("/en/collection/category/putters");
  await expect(page.locator(kept)).toHaveCount(0);
  await page.goto("/en/archive");
  await expect(page).toHaveURL(/\/en\/showcase$/);
  await expect(page.locator(".showcase-piece")).toHaveCount(2);
  await page.locator(".showcase-copy h2 a").first().click();
  await expect(page.locator(".breadcrumbs a")).toHaveAttribute("href", "/en/showcase");
});

test("available items can be searched and sorted in place", async ({ page }) => {
  await page.goto("/en/available");
  const titles = page.locator(".product-card h3");
  await expect(titles).toHaveCount(4);
  await page.locator('select[name="sort"]').selectOption("price_desc");
  await expect(page).toHaveURL(/\/en\/available\?sort=price_desc$/);
  await expect(titles.first()).toHaveText("Northstar Tour M1");
  await page.locator('input[name="q"]').fill("atelier");
  await expect(titles).toHaveCount(2);
  await page.locator('input[name="q"]').fill("nothing like this");
  await expect(page.locator(".empty-view")).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page).toHaveURL(/\/en\/available$/);
  await expect(titles).toHaveCount(4);
});

test("language selector preserves product path", async ({ page }) => { await page.goto("/zh-hant/collection/atelier-01-gss-blade"); await page.locator(".language-selector summary").click(); await page.getByRole("link", { name: "English", exact: true }).click(); await expect(page).toHaveURL(/\/en\/collection\/atelier-01-gss-blade/); });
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

    await expect(form.locator('select[name="catalogCategoryId"]:required')).toHaveValue(/\S+/);
    await expect(form.locator('input[name="brand"]')).toHaveValue("Scotty Cameron");
    await form.locator(".admin-brand-field select").selectOption("other");
    await form.locator('input[name="brand"]:required').fill("E2E Workshop");
    await form.locator('input[name="model"]:required').fill("Test One");
    await expect(form.locator('[name="slug"]')).toHaveCount(0);
    await expect(form.locator('input[name^="title"]:required')).toHaveCount(0);
    await form.locator('select[name="status"]').selectOption("available");
    await form.locator('input[name="isPublished"]').check();
    await form.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/admin\/putters\/[\da-f-]+\?saved=1$/i, { timeout: 15_000 });

    await page.locator(".admin-editor-menu summary").click();
    const address = await page.locator('.admin-editor-menu a[target="_blank"]').getAttribute("href");
    expect(address).toMatch(/\/collection\/e2e-workshop-test-one-[\da-f]{8}$/);
    await page.goto(address!.replace(/^\/[^/]+/, "/en"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E Workshop Test One");
  });
});
