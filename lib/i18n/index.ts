import { notFound } from "next/navigation";
import { en } from "@/messages/en";
import { zhHans } from "@/messages/zh-hans";
import { zhHant } from "@/messages/zh-hant";
import { vi } from "@/messages/vi";
import { th } from "@/messages/th";
import { ms } from "@/messages/ms";
import { id } from "@/messages/id";
import { isLocale } from "@/lib/locale-selection";
import { locales, type Locale } from "@/lib/types";

export { isLocale };
const dictionaries = { en, "zh-hans": zhHans, "zh-hant": zhHant, vi, th, ms, id } as const;

export function requireLocale(value: string): Locale {
  if (!isLocale(value)) notFound();
  return value;
}

export function getMessages<L extends Locale>(locale: L): (typeof dictionaries)[L] {
  return dictionaries[locale];
}

export function localePath(locale: Locale, path = "") {
  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`.replace(/\/$/, "") || `/${locale}`;
}

export function languageAlternates(path = "") {
  return {
    ...Object.fromEntries(locales.map((locale) => [Intl.getCanonicalLocales(locale)[0], localePath(locale, path)])),
    // Only the bare home page picks a language for the visitor.
    "x-default": path ? localePath("en", path) : "/",
  };
}
