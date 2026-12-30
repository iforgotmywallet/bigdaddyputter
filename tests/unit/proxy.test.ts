import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { locales } from "@/lib/types";
import { proxy } from "@/proxy";

function request(headers: Record<string, string> = {}, query = "") {
  return new NextRequest(`https://scotty-goldenbell.com/${query}`, { headers });
}

describe("root locale proxy", () => {
  it.each([["HK", "zh-hant"], ["CN", "zh-hans"], ["VN", "vi"], ["CA", "en"]])("redirects visitors in %s without remembering the guess", (country, locale) => {
    const response = proxy(request({ "x-vercel-ip-country": country }, "?ref=gallery&tag=a&tag=b"));
    expect(response.headers.get("location")).toBe(`https://scotty-goldenbell.com/${locale}?ref=gallery&tag=a&tag=b`);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each(locales)("honors a chosen %s over location", (locale) => {
    const response = proxy(request({ cookie: `language_choice=${locale}`, "x-vercel-ip-country": locale === "th" ? "HK" : "TH" }));
    expect(response.headers.get("location")).toBe(`https://scotty-goldenbell.com/${locale}`);
  });

  it("ignores an invalid choice and the language last viewed", () => {
    const response = proxy(request({ cookie: "language_choice=fr; site_locale=vi", "x-vercel-ip-country": "ID" }));
    expect(response.headers.get("location")).toBe("https://scotty-goldenbell.com/id");
  });

  it("passes through to the root page for a database default when nothing is recognized", () => {
    const response = proxy(request({ "x-vercel-ip-country": "XX" }));
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("location")).toBeNull();
  });
});
