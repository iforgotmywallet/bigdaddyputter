import "server-only";

import { getSiteSettings } from "@/db/queries/settings";
import { getAdminMessages } from "@/lib/admin-i18n";
import { getPreferredLocale } from "@/lib/locale-preference";
import { isAdminLocale } from "@/lib/locale-selection";
import type { AdminLocale } from "@/lib/types";

export async function getAdminLanguage(defaultLocale?: AdminLocale) {
  const locale = defaultLocale ?? (await getSiteSettings()).defaultLocale;
  return { locale, messages: getAdminMessages(locale) };
}

export async function getAdminLoginLanguage() {
  const fallback = (await getSiteSettings()).defaultLocale;
  const preferred = await getPreferredLocale(fallback);
  const locale = isAdminLocale(preferred) ? preferred : fallback;
  return { locale, messages: getAdminMessages(locale) };
}

export function adminHtmlLanguage(locale: AdminLocale) {
  return locale === "zh-hans" ? "zh-Hans" : locale === "zh-hant" ? "zh-Hant" : "en";
}
