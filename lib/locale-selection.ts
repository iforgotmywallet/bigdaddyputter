import { adminLocales, locales, type AdminLocale, type Locale } from "@/lib/types";

/** The language last viewed. The admin sign-in page follows it. */
export const LOCALE_PREFERENCE_COOKIE = "site_locale";
/** Set only when a visitor picks a language, so it can outrank their location. */
export const LANGUAGE_CHOICE_COOKIE = "language_choice";

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export function isAdminLocale(value: string | undefined): value is AdminLocale {
  return adminLocales.includes(value as AdminLocale);
}

export function parseLocalePreference(value: string | undefined, fallback: Locale): Locale {
  return isLocale(value) ? value : fallback;
}

export const languageNames: Record<Locale, string> = {
  "zh-hant": "繁體中文", "zh-hans": "简体中文", en: "English",
  vi: "Tiếng Việt", th: "ไทย", ms: "Bahasa Melayu", id: "Bahasa Indonesia",
};

/** Written in the language it offers, for visitors who cannot read the current page. */
export const viewInLanguage: Record<Locale, string> = {
  "zh-hant": "以繁體中文瀏覽", "zh-hans": "用简体中文浏览", en: "View in English",
  vi: "Xem bằng tiếng Việt", th: "ดูเป็นภาษาไทย", ms: "Lihat dalam Bahasa Melayu", id: "Lihat dalam Bahasa Indonesia",
};

const countryLanguages = new Map<string, Locale>([
  ["HK", "zh-hant"], ["MO", "zh-hant"], ["TW", "zh-hant"], ["SG", "zh-hant"], ["CN", "zh-hans"],
  ["VN", "vi"], ["TH", "th"], ["MY", "ms"], ["BN", "ms"], ["ID", "id"],
]);

/** The first supported language in an Accept-Language header. */
function localeFromBrowser(header: string | null): Locale | undefined {
  const preferences = (header ?? "").split(",").map((entry) => {
    const [tag, ...parameters] = entry.trim().toLowerCase().split(";");
    const quality = parameters.find((parameter) => parameter.trim().startsWith("q="));
    return { tag, quality: quality ? Number(quality.trim().slice(2)) : 1 };
  }).filter(({ quality }) => quality > 0).sort((a, b) => b.quality - a.quality);
  for (const { tag } of preferences) {
    const language = tag.split("-")[0];
    if (language === "zh") return /-(hant|tw|hk|mo)\b/.test(tag) && !tag.includes("-hans") ? "zh-hant" : "zh-hans";
    if (isLocale(language)) return language;
  }
}

/** Location decides where the site has a local language. Elsewhere the browser does, then English. */
export function detectVisitorLocale(headers: Headers): Locale | undefined {
  const country = headers.get("x-vercel-ip-country")?.trim().toUpperCase() ?? "";
  const known = /^[A-Z]{2}$/.test(country) && country !== "XX" && country !== "ZZ";
  // Without a location or a supported browser language, the site setting applies.
  return countryLanguages.get(country) ?? localeFromBrowser(headers.get("accept-language")) ?? (known ? "en" : undefined);
}
