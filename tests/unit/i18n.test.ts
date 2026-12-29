import { describe, expect, it } from "vitest";
import { getMessages, isLocale } from "@/lib/i18n";
import { DEFAULT_CATALOG_CATEGORIES } from "@/lib/constants";
import { locales } from "@/lib/types";

function stringPaths(value: unknown, path: string[] = []): string[][] {
  if (typeof value === "string") return [path];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => stringPaths(child, [...path, key]));
}

describe("locale validation", () => {
  it.each(["zh-hant", "zh-hans", "en", "vi", "th", "ms", "id"])("accepts %s", (locale) => expect(isLocale(locale)).toBe(true));
  it("rejects unsupported locale", () => expect(isLocale("fr")).toBe(false));
});

describe("visitor translations", () => {
  const paths = stringPaths(getMessages("en"));
  it.each(locales)("provides nonempty text for every English message in %s", (locale) => {
    const messages = getMessages(locale);
    for (const path of paths) {
      expect(messages, `${locale}.${path.join(".")}`).toHaveProperty(path, expect.stringMatching(/\S/));
    }
  });
});

describe("availability labels", () => {
  it.each(locales)("defines every public status in %s", (locale) => {
    for (const status of ["available", "reserved", "sold", "display_only"] as const) {
      expect(getMessages(locale).status[status]).toBeTruthy();
    }
  });
  it.each([
    ["zh-hant", "全部"],
    ["zh-hans", "全部"],
    ["en", "All"],
    ["vi", "Tất cả"],
    ["th", "ทั้งหมด"],
    ["ms", "Semua"],
    ["id", "Semua"],
  ] as const)("uses a readable default filter label in %s", (locale, label) => {
    expect(getMessages(locale).common.all).toBe(label);
  });
});

describe("catalogue categories", () => {
  it("ships the four requested categories with one default", () => {
    expect(DEFAULT_CATALOG_CATEGORIES.map((category) => category.slug)).toEqual(["putters", "headcovers", "golf-bags", "accessories"]);
    expect(DEFAULT_CATALOG_CATEGORIES.filter((category) => category.isDefault)).toHaveLength(1);
    expect(DEFAULT_CATALOG_CATEGORIES[0].name["zh-hans"]).toBe("推杆");
  });
});

describe("collector-facing Chinese terminology", () => {
  it("uses an explicit not-for-sale status in Chinese and English", () => {
    expect(getMessages("zh-hant").status.display_only).toBe("私人珍藏・非賣品");
    expect(getMessages("zh-hans").status.display_only).toBe("私人收藏・非卖品");
    expect(getMessages("en").status.display_only).toBe("Private Collection · Not for Sale");
  });

  it("does not use retired literal translations", () => {
    const messages = JSON.stringify([getMessages("zh-hant"), getMessages("zh-hans")]);
    for (const retired of ["僅供典藏", "仅供典藏", "工房", "隨附物件", "随附物件", "私人選藏", "私人选藏"]) {
      expect(messages).not.toContain(retired);
    }
  });
});

describe("admin storefront warning", () => {
  it.each(locales)("defines the admin-session controls in %s", (locale) => {
    const messages = getMessages(locale).adminSession;
    expect(messages.warning).toBeTruthy();
    expect(messages.logout).toBeTruthy();
    expect(messages.blockedTitle).toBeTruthy();
  });
});
