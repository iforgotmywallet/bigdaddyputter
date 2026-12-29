import { describe, expect, it } from "vitest";
import {
  isAdminLocale,
  isLocale,
  localeFromVisitorRegion,
  parseLocalePreference,
} from "@/lib/locale-selection";
import { locales } from "@/lib/types";

describe("locale selection", () => {
  it("uses Traditional Chinese for Hong Kong, Taiwan, and Singapore", () => {
    expect(localeFromVisitorRegion("HK", "AS")).toBe("zh-hant");
    expect(localeFromVisitorRegion("hk", "as")).toBe("zh-hant");
    expect(localeFromVisitorRegion("TW", "AS")).toBe("zh-hant");
    expect(localeFromVisitorRegion("SG", "AS")).toBe("zh-hant");
  });

  it.each([
    ["VN", "vi"],
    ["TH", "th"],
    ["MY", "ms"],
    ["ID", "id"],
  ])("uses the local language in %s even without a continent header", (country, language) => {
    expect(localeFromVisitorRegion(country, "AS")).toBe(language);
    expect(localeFromVisitorRegion(country.toLowerCase(), null)).toBe(language);
  });

  it("uses Simplified Chinese in China and the remaining Asian regions", () => {
    expect(localeFromVisitorRegion("CN", "AS")).toBe("zh-hans");
    expect(localeFromVisitorRegion("CN", null)).toBe("zh-hans");
    expect(localeFromVisitorRegion("JP", "AS")).toBe("zh-hans");
    expect(localeFromVisitorRegion(null, "AS")).toBe("zh-hans");
  });

  it("uses English outside Asia", () => {
    expect(localeFromVisitorRegion("CA", "NA")).toBe("en");
    expect(localeFromVisitorRegion(null, "EU")).toBe("en");
  });

  it("defers missing and placeholder locations to the site default", () => {
    expect(localeFromVisitorRegion(null, null)).toBeUndefined();
    expect(localeFromVisitorRegion(" ", "")).toBeUndefined();
    expect(localeFromVisitorRegion("XX", null)).toBeUndefined();
    expect(localeFromVisitorRegion("ZZ", "unknown")).toBeUndefined();
  });

  it.each(locales)("recognizes and preserves the visitor preference %s", (locale) => {
    expect(isLocale(locale)).toBe(true);
    expect(parseLocalePreference(locale, "zh-hant")).toBe(locale);
  });

  it("uses the configured language for invalid or absent preferences", () => {
    expect(parseLocalePreference("invalid", "zh-hans")).toBe("zh-hans");
    expect(parseLocalePreference(undefined, "en")).toBe("en");
  });

  it("keeps the admin language choices separate from visitor-only languages", () => {
    expect(locales.filter(isAdminLocale).sort()).toEqual(["en", "zh-hans", "zh-hant"]);
  });
});
