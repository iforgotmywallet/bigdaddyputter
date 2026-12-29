import { adminLocales, locales, type AdminLocale, type Locale } from "@/lib/types";

export const LOCALE_PREFERENCE_COOKIE = "site_locale";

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

const countryLanguages = new Map<string, Locale>([
  ["HK", "zh-hant"], ["TW", "zh-hant"], ["SG", "zh-hant"], ["CN", "zh-hans"],
  ["VN", "vi"], ["TH", "th"], ["MY", "ms"], ["ID", "id"],
]);

export function localeFromVisitorRegion(country: string | null, continent: string | null): Locale | undefined {
  const code = country?.trim().toUpperCase() ?? "";
  const region = continent?.trim().toUpperCase() ?? "";
  const language = countryLanguages.get(code);
  if (language) return language;
  if (region === "AS") return "zh-hans";
  if (["AF", "AN", "EU", "NA", "OC", "SA"].includes(region)) return "en";
  // Missing geolocation (including placeholder country codes) uses the site setting.
  return /^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "ZZ" ? "en" : undefined;
}
