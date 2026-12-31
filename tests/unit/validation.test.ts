import { describe, expect, it } from "vitest";
import { parseCollectionFilters, slugSchema } from "@/lib/validation/collection";
import { visitorOnlyLocales } from "@/lib/types";
import { inquirySchema } from "@/lib/validation/inquiry";
import { customerInterestSchema, customerProfileSchema } from "@/lib/validation/customer";
import { catalogCategoryAdminSchema, mediaCleanupSchema, putterAdminSchema, siteSettingsAdminSchema } from "@/lib/validation/admin";
import { BRAND_NAME, BRAND_SHORT_NAME } from "@/lib/constants";
import { buildCategorySpecifications } from "@/lib/category-specifications";

describe("slug validation", () => {
  it("accepts normalized slugs", () => expect(slugSchema.safeParse("atelier-01-gss").success).toBe(true));
  it("rejects unsafe slugs", () => expect(slugSchema.safeParse("../Admin Page").success).toBe(false));
});

describe("collection filter parsing", () => {
  it("normalizes page and sort", () => expect(parseCollectionFilters({ page: "2", sort: "newest", material: "GSS" })).toMatchObject({ page: 2, sort: "newest", material: "GSS" }));
  it("falls back for invalid values", () => expect(parseCollectionFilters({ page: "-5", sort: "random" })).toMatchObject({ page: 1, sort: "featured" }));
});

describe("inquiry validation", () => {
  const valid = { name: "Ada Collector", contactMethod: "email", contactValue: "ada@example.com", countryRegion: "HK", message: "I would like to learn more about this putter.", locale: "en", consent: "on", company: "" };
  it("accepts and normalizes a valid inquiry", () => expect(inquirySchema.safeParse({ ...valid, name: " Ada   Collector " }).data?.name).toBe("Ada Collector"));
  it.each(visitorOnlyLocales)("accepts an inquiry in %s", (locale) => {
    expect(inquirySchema.parse({ ...valid, locale }).locale).toBe(locale);
  });
  it("rejects short messages", () => expect(inquirySchema.safeParse({ ...valid, message: "Hello" }).success).toBe(false));
  it("rejects a filled honeypot", () => expect(inquirySchema.safeParse({ ...valid, company: "Bots Ltd" }).success).toBe(false));
});

describe("customer account validation", () => {
  it.each(visitorOnlyLocales)("accepts %s for customer preferences and saved items", (locale) => {
    const profile = { name: "Ethan Collector", preferredLocale: locale, countryRegion: "", phone: "", contactPreference: "email", marketingOptIn: false };
    expect(customerProfileSchema.parse(profile).preferredLocale).toBe(locale);
    expect(customerInterestSchema.parse({ intent: "add", putterId: "58d7ce9a-823d-435d-b7e6-177b9344433b", locale, slug: "demo-item" }).locale).toBe(locale);
  });
  it("accepts bounded profile settings", () => expect(customerProfileSchema.safeParse({ name: "Ethan Collector", preferredLocale: "en", countryRegion: "Hong Kong", phone: "+852 5555 5555", contactPreference: "whatsapp", marketingOptIn: false }).success).toBe(true));
  it("rejects forged interest identifiers", () => expect(customerInterestSchema.safeParse({ intent: "add", putterId: "not-a-uuid", locale: "en", slug: "../private" }).success).toBe(false));
});

describe("admin site settings validation", () => {
  const valid = {
    defaultLocale: "zh-hant",
    contactEmail: "collector@example.com",
    location: "Hong Kong",
    whatsappUrl: "",
    wechatId: "",
    instagramUrl: "https://instagram.com/scottygoldenbell",
    xiaohongshuUrl: "",
  };

  it.each(visitorOnlyLocales)("keeps %s out of admin language choices", (defaultLocale) => {
    expect(siteSettingsAdminSchema.safeParse({ ...valid, defaultLocale }).success).toBe(false);
  });
  it("accepts empty optional contact channels", () => expect(siteSettingsAdminSchema.safeParse(valid).success).toBe(true));
  it("keeps the canonical brand identity outside editable site settings", () => {
    expect(BRAND_NAME).toBe("ScottyGoldenBell");
    expect(BRAND_SHORT_NAME).toBe("SGB");
    expect(siteSettingsAdminSchema.parse({ ...valid, brandName: "Other", logoText: "Other" })).not.toHaveProperty("brandName");
  });
  it("rejects invalid email and non-http channel URLs", () => {
    expect(siteSettingsAdminSchema.safeParse({ ...valid, contactEmail: "not-an-email" }).success).toBe(false);
    expect(siteSettingsAdminSchema.safeParse({ ...valid, whatsappUrl: "javascript:alert(1)" }).success).toBe(false);
  });
});

describe("admin putter validation", () => {
  const required = {
    catalogCategoryId: "10000000-0000-4000-8000-000000000001",
    brand: "Scotty Cameron",
    model: "GSS Timeless TourType Circle T",
  };
  const valid = {
    ...required,
    priceMode: "amount",
    priceAmount: "35000",
    priceCurrency: "USD",
    imagesJson: "[]",
  };

  it("needs only the category, maker and model for a private draft", () => {
    const title = `${required.brand} ${required.model}`;
    expect(putterAdminSchema.parse(required)).toMatchObject({
      title,
      status: "private", priceMode: "hidden", priceCurrency: "HKD",
      isFeatured: false, isPublished: false,
    });
  });

  it.each(Object.keys(required))("rejects a missing or blank %s", (name) => {
    for (const value of [undefined, "   "]) {
      const result = putterAdminSchema.safeParse({ ...required, [name]: value });
      expect(result.error?.issues.map((issue) => issue.path)).toEqual([[name]]);
    }
  });

  it("keeps the original title and every translation", () => {
    const translations = { vi: { text: { title: " Gậy ", overview: "Cũ" }, fingerprints: { title: "abc", overview: "def" } } };
    const item = putterAdminSchema.parse({ ...required, title: "  收藏版  ", overview: "一\r\n二", translationsJson: JSON.stringify(translations) });
    expect(item.title).toBe("收藏版");
    expect(item.overview).toBe("一\n二");
    expect(item.translations?.vi?.text).toEqual({ title: "Gậy", overview: "Cũ" });
    const cleared = putterAdminSchema.parse({ ...required, title: "收藏版", overview: "", translationsJson: JSON.stringify(translations) });
    expect(cleared.translations?.vi?.text).toEqual({ title: "Gậy" });
  });

  it.each(["{", '{"fr":{"text":{},"fingerprints":{}}}', JSON.stringify({ en: { text: { title: "A".repeat(181) }, fingerprints: {} } })])("rejects invalid translations", (translationsJson) => {
    expect(putterAdminSchema.safeParse({ ...required, translationsJson }).success).toBe(false);
  });

  it("fills blank titles on published listings", () => {
    const item = putterAdminSchema.parse({
      ...required, title: "   ", priceCurrency: "",
      isPublished: true, status: "available", headWeightGrams: "", conditionScore: " ",
    });
    expect(item.title).toBe(`${required.brand} ${required.model}`);
    expect(item.priceCurrency).toBe("HKD");
    expect(item.headWeightGrams).toBe("");
    expect(item.conditionScore).toBe("");
  });

  it("fits generated titles into the translation column", () => {
    const item = putterAdminSchema.parse({ ...required, brand: "A".repeat(100), model: "B".repeat(120) });
    expect(item.title).toHaveLength(180);
  });

  it("accepts a normal display amount instead of requiring cents", () => expect(putterAdminSchema.safeParse(valid).success).toBe(true));
  it("requires an amount only when amount display is selected", () => {
    for (const priceAmount of [undefined, "", " ", "invalid", "-5", "21474836.48"]) {
      expect(putterAdminSchema.safeParse({ ...valid, priceAmount }).success).toBe(false);
      expect(putterAdminSchema.safeParse({ ...valid, priceMode: "hidden", priceAmount }).success).toBe(true);
      expect(putterAdminSchema.safeParse({ ...valid, priceMode: "on_request", priceAmount }).success).toBe(true);
    }
  });
  it("keeps valid optional details and skips unusable ones without blocking a listing", () => {
    const item = putterAdminSchema.parse({ ...valid, releaseDate: "2026-06-15", pocketCount: "7", weightPounds: "5.8", lengthInches: "34" });
    expect(item).toMatchObject({ releaseDate: "2026-06-15", pocketCount: 7, weightPounds: 5.8, lengthInches: 34 });
    const partial = putterAdminSchema.parse({ ...required, releaseDate: "June 15", headWeightGrams: "unknown", releaseYear: "1000" });
    expect(partial.releaseDate).toBeUndefined();
    expect(partial.headWeightGrams).toBeUndefined();
    expect(partial.releaseYear).toBeUndefined();
  });

  it("distinguishes omitted images from explicit removal and rejects malformed image lists", () => {
    expect(putterAdminSchema.parse(required).imagesJson).toBeUndefined();
    expect(putterAdminSchema.parse(valid).imagesJson).toEqual([]);
    expect(putterAdminSchema.safeParse({ ...required, imagesJson: "broken" }).success).toBe(false);
  });
});

describe("category-specific specification storage", () => {
  it("keeps only fields belonging to the selected category", () => {
    expect(buildCategorySpecifications("headcovers", { headcoverFit: "Blade", colorway: "Red", bagType: "Stand bag", headStyle: "Blade" })).toEqual({ headcoverFit: "Blade", colorway: "Red" });
    expect(buildCategorySpecifications("golf-bags", { bagType: "Pathfinder stand bag", pocketCount: 7, accessoryType: "Ball marker" })).toEqual({ bagType: "Pathfinder stand bag", pocketCount: 7 });
  });
  it("gives additional categories a useful generic specification set", () => {
    expect(buildCategorySpecifications("apparel", { material: "Cotton", dimensions: "Large", bagType: "Stand bag" })).toEqual({ material: "Cotton", dimensions: "Large" });
  });
});

describe("catalogue category validation", () => {
  const valid = { slug: "headcovers", nameZhHant: "桿套", nameZhHans: "杆套", nameEn: "Headcovers", descriptionZhHant: "", descriptionZhHans: "", descriptionEn: "", displayOrder: 1, isDefault: false, isActive: true };
  it("accepts an additional localized category", () => expect(catalogCategoryAdminSchema.safeParse(valid).success).toBe(true));
  it("rejects category URL names with spaces", () => expect(catalogCategoryAdminSchema.safeParse({ ...valid, slug: "Golf Bags" }).success).toBe(false));
});

describe("media cleanup validation", () => {
  it("accepts only bounded product-folder keys", () => {
    expect(mediaCleanupSchema.safeParse({ storageKeys: ["bigdaddyputter/products/item-123.jpg"] }).success).toBe(true);
    expect(mediaCleanupSchema.safeParse({ storageKeys: ["bigdaddyputter/avatars/item-123.jpg"] }).success).toBe(false);
    expect(mediaCleanupSchema.safeParse({ storageKeys: Array.from({ length: 13 }, (_, index) => `bigdaddyputter/products/${index}.jpg`) }).success).toBe(false);
  });
});
