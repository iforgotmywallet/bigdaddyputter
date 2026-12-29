import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { locales } from "@/lib/types";
import { proxy } from "@/proxy";

function request(headers: Record<string, string> = {}, query = "") {
  return new NextRequest(`https://scotty-goldenbell.com/${query}`, { headers });
}

describe("root locale proxy", () => {
  it.each([
    ["HK", "AS", "zh-hant"],
    ["TW", "AS", "zh-hant"],
    ["SG", "AS", "zh-hant"],
    ["CN", "AS", "zh-hans"],
    ["JP", "AS", "zh-hans"],
    ["VN", "AS", "vi"],
    ["TH", "AS", "th"],
    ["MY", "AS", "ms"],
    ["ID", "AS", "id"],
    ["CA", "NA", "en"],
  ])("redirects first-time visitors in %s and remembers the language", (country, continent, locale) => {
    const response = proxy(request({
      "x-vercel-ip-country": country,
      "x-vercel-ip-continent": continent,
    }, "?ref=gallery"));

    expect(response.headers.get("location")).toBe(`https://scotty-goldenbell.com/${locale}?ref=gallery`);
    expect(response.cookies.get("site_locale")).toMatchObject({ value: locale, path: "/", maxAge: 31536000 });
  });

  it.each(locales)("honors a saved %s preference over location without replacing it", (locale) => {
    const response = proxy(request({
      cookie: `site_locale=${locale}`,
      "x-vercel-ip-country": locale === "th" ? "HK" : "TH",
      "x-vercel-ip-continent": "AS",
    }, "?ref=gallery&tag=a&tag=b"));

    expect(response.headers.get("location")).toBe(`https://scotty-goldenbell.com/${locale}?ref=gallery&tag=a&tag=b`);
    expect(response.cookies.get("site_locale")).toBeUndefined();
  });

  it("uses the saved language even when location is unavailable", () => {
    const response = proxy(request({ cookie: "site_locale=ms" }));
    expect(response.headers.get("location")).toBe("https://scotty-goldenbell.com/ms");
  });

  it("replaces an invalid cookie with the detected locale", () => {
    const response = proxy(request({ cookie: "site_locale=fr", "x-vercel-ip-country": "ID" }));
    expect(response.headers.get("location")).toBe("https://scotty-goldenbell.com/id");
    expect(response.cookies.get("site_locale")?.value).toBe("id");
  });

  it("passes through to the root page for a database default when no preference or region is recognized", () => {
    for (const req of [request(), request({ "x-vercel-ip-country": "XX", cookie: "site_locale=fr" })]) {
      const response = proxy(req);
      expect(response.headers.get("x-middleware-next")).toBe("1");
      expect(response.headers.get("location")).toBeNull();
      expect(response.cookies.get("site_locale")).toBeUndefined();
    }
  });
});
