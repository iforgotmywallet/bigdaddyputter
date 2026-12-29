import { catalogSeedItems } from "@/db/catalog-seed-items";
import { DEFAULT_CATALOG_CATEGORIES, defaultSettings } from "@/lib/constants";
import { getMessages } from "@/lib/i18n";
import { isAdminLocale } from "@/lib/locale-selection";
import type { CatalogCategory, Locale, Putter, PutterTranslation, SiteSettings, VisitorOnlyLocale } from "@/lib/types";
import { viProducts } from "@/messages/products/vi";
import { thProducts } from "@/messages/products/th";
import { msProducts } from "@/messages/products/ms";
import { idProducts } from "@/messages/products/id";

const curated: Record<VisitorOnlyLocale, Record<string, PutterTranslation>> = {
  vi: viProducts, th: thProducts, ms: msProducts, id: idProducts,
};
const originals = new Map(catalogSeedItems.map((item) => [item.slug, item.translations.en]));

export function siteCopy(settings: SiteSettings, locale: Locale) {
  const messages = getMessages(locale);
  const site = "site" in messages ? messages.site : undefined;
  function text(key: "announcement" | "heroTitle" | "heroSubtitle") {
    const value = settings[key];
    if (isAdminLocale(locale)) return value[locale];
    return site && value.en === defaultSettings[key].en ? site[key] : value.en;
  }
  return {
    heroTitle: text("heroTitle"), heroSubtitle: text("heroSubtitle"),
    announcement: text("announcement"),
    location: site && settings.location === defaultSettings.location ? site.location : settings.location,
  };
}

export function categoryCopy(category: CatalogCategory, locale: Locale) {
  if (isAdminLocale(locale)) return { name: category.name[locale], description: category.description[locale] };
  const original = DEFAULT_CATALOG_CATEGORIES.find((item) => item.slug === category.slug);
  const { categories } = getMessages(locale).site;
  const translated = categories[category.slug as keyof typeof categories];
  return {
    name: translated && category.name.en === original?.name.en ? translated.name : category.name.en,
    description: translated && category.description.en === original?.description.en ? translated.description : category.description.en,
  };
}

const newRelease = { vi: "Vừa ra mắt", th: "เพิ่งเปิดตัว", ms: "Baru dilancarkan", id: "Baru dirilis" };

export function productCopy(putter: Putter, locale: Locale): PutterTranslation {
  if (isAdminLocale(locale)) return putter.translations[locale];
  const localized = putter.translations[locale];
  if (localized) return localized;
  const { en, "zh-hans": simplified } = putter.translations;
  const original = originals.get(putter.slug);
  const translated = curated[locale][putter.slug];
  const copy = { ...en };
  // Only translate unchanged source fields. Never replace newer owner edits with old catalogue text.
  if (original && translated) {
    for (const key of Object.keys(copy) as (keyof PutterTranslation)[]) {
      if (en[key] === original[key]) copy[key] = translated[key];
    }
  }
  if (!copy.overview && simplified.overview === "新发布") copy.overview = newRelease[locale];
  if (!copy.subtitle && /^[\d.]+$/.test(simplified.subtitle)) copy.subtitle = simplified.subtitle;
  return copy;
}
