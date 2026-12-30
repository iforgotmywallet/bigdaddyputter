import { describe, expect, it } from "vitest";
import {
  detectVisitorLocale,
  isAdminLocale,
  isLocale,
  parseLocalePreference,
} from "@/lib/locale-selection";
import { locales } from "@/lib/types";

describe("locale selection", () => {
  const detect = (country?: string, browser?: string) => detectVisitorLocale(new Headers({
    ...(country === undefined ? {} : { "x-vercel-ip-country": country }),
    ...(browser === undefined ? {} : { "accept-language": browser }),
  }));

  it.each([
    ["HK", "zh-hant"], ["MO", "zh-hant"], ["TW", "zh-hant"], ["SG", "zh-hant"], ["CN", "zh-hans"],
    ["VN", "vi"], ["TH", "th"], ["MY", "ms"], ["BN", "ms"], ["ID", "id"], [" hk ", "zh-hant"],
  ])("uses the local language in %s whatever the browser prefers", (country, language) => {
    expect(detect(country)).toBe(language);
    expect(detect(country, "en-US,en;q=0.9")).toBe(language);
  });

  it.each([
    ["zh-TW,zh;q=0.9,en;q=0.8", "zh-hant"], ["zh-Hant-HK", "zh-hant"], ["zh-CN,zh;q=0.9", "zh-hans"], ["zh-Hans-HK", "zh-hans"], ["zh", "zh-hans"],
    ["fr-FR,fr;q=0.9,vi;q=0.5,en;q=0.7", "en"], ["th;q=0,id-ID", "id"], ["ja-JP,ja", "en"], ["*", "en"],
  ])("follows a browser set to %s in countries without a site language", (browser, language) => {
    expect(detect("JP", browser)).toBe(language);
    expect(detect("CA", browser)).toBe(language);
  });

  it("uses English in countries without a site language or browser preference", () => {
    for (const country of ["JP", "KR", "IN", "AE", "CA", "GB"]) expect(detect(country)).toBe("en");
  });

  it("without a location follows the browser, then defers to the site default", () => {
    expect(detect(undefined, "ms-MY")).toBe("ms");
    expect(detect("XX", "vi")).toBe("vi");
    for (const country of [undefined, "", "XX", "ZZ"]) expect(detect(country, "fr")).toBeUndefined();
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
