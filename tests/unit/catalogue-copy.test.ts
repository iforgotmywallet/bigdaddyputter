import { describe, expect, it } from "vitest";
import { filterPublishedPutters } from "@/db/queries/putters";
import { specificationCopy } from "@/messages/products/specifications";
import { catalogSeedItems } from "@/db/catalog-seed-items";
import { DEFAULT_CATALOG_CATEGORIES, defaultSettings } from "@/lib/constants";
import { getMessages } from "@/lib/i18n";
import { categoryCopy, productCopy, siteCopy } from "@/lib/i18n/catalogue";
import { adminLocales, visitorOnlyLocales, type AdminLocale, type Putter, type PutterTranslation, type VisitorOnlyLocale } from "@/lib/types";
import { idProducts } from "@/messages/products/id";
import { msProducts } from "@/messages/products/ms";
import { thProducts } from "@/messages/products/th";
import { viProducts } from "@/messages/products/vi";

const translations: Record<VisitorOnlyLocale, Record<string, PutterTranslation>> = {
  vi: viProducts, th: thProducts, ms: msProducts, id: idProducts,
};

function visitorCopy(seed: (typeof catalogSeedItems)[number], locale: AdminLocale): PutterTranslation {
  const { title, subtitle, overview } = seed.translations[locale];
  return { title, subtitle, overview };
}

// The owner's live text and the reference seed must be independent objects.
function listing(seed = catalogSeedItems[0]): Putter {
  const timestamp = seed.publishedAt.toISOString();
  return {
    ...seed, isNewArrival: false, publishedAt: timestamp, updatedAt: timestamp, images: [], tags: [],
    translations: { "zh-hant": visitorCopy(seed, "zh-hant"), "zh-hans": visitorCopy(seed, "zh-hans"), en: visitorCopy(seed, "en") },
  };
}

describe.each(visitorOnlyLocales)("visitor catalogue in %s", (locale) => {
  const { categories, ...site } = getMessages(locale).site;

  it("matches translated names in collection search and keeps custom specifications", () => {
    const item = listing();
    const search = productCopy(item, locale).title;
    expect(filterPublishedPutters([item], { search }, locale)).toEqual([item]);
    expect(specificationCopy("SSS (stainless steel)", locale)).not.toBe("SSS (stainless steel)");
    expect(specificationCopy("Custom 637", locale)).toBe("Custom 637");
  });

  it("localizes the default homepage, categories and all curated listings", () => {
    expect(siteCopy(defaultSettings, locale)).toEqual(site);
    for (const category of DEFAULT_CATALOG_CATEGORIES) {
      expect(categoryCopy(category, locale)).toEqual(categories[category.slug as keyof typeof categories]);
    }
    for (const seed of catalogSeedItems) {
      const copy = productCopy(listing(seed), locale);
      expect(copy).toEqual(translations[locale][seed.slug]);
      expect(copy.overview).not.toBe(seed.translations.en.overview);
    }
  });

  it("keeps owner edits and intentional blanks while translating untouched fields", () => {
    const settings = structuredClone(defaultSettings);
    settings.heroTitle.en = "Summer collection";
    settings.announcement.en = "";
    settings.location = "Kowloon";
    expect(siteCopy(settings, locale)).toEqual({ ...site, heroTitle: "Summer collection", announcement: "", location: "Kowloon" });

    const category = structuredClone(DEFAULT_CATALOG_CATEGORIES[0]);
    category.description.en = "Members' preview";
    expect(categoryCopy(category, locale)).toEqual({ name: categories.putters.name, description: "Members' preview" });

    const item = listing();
    item.translations.en.overview = "Grip replaced";
    item.translations.en.subtitle = "";
    const original = structuredClone(item.translations);
    expect(productCopy(item, locale)).toEqual({ ...translations[locale][item.slug], overview: "Grip replaced", subtitle: "" });
    expect(item.translations).toEqual(original);
  });

  it("uses English for new categories and items until localized text exists", () => {
    const category = { ...DEFAULT_CATALOG_CATEGORIES[0], slug: "new-category" };
    expect(categoryCopy(category, locale)).toEqual({ name: category.name.en, description: category.description.en });
    const item = { ...listing(), slug: "new-item" };
    expect(productCopy(item, locale)).toEqual(item.translations.en);
    item.translations[locale] = { ...item.translations.en, title: "Limited 001" };
    expect(productCopy(item, locale)).toEqual(item.translations[locale]);
  });

  it("prefers a saved translation over the bundled translation for an existing item", () => {
    const item = listing();
    item.translations[locale] = { ...translations[locale][item.slug], title: "Updated title" };
    expect(productCopy(item, locale)).toEqual(item.translations[locale]);
  });
});

it.each(adminLocales)("keeps original %s site, category and item copy", (locale) => {
  expect(siteCopy(defaultSettings, locale)).toEqual({
    announcement: defaultSettings.announcement[locale], heroTitle: defaultSettings.heroTitle[locale],
    heroSubtitle: defaultSettings.heroSubtitle[locale], location: defaultSettings.location,
  });
  for (const category of DEFAULT_CATALOG_CATEGORIES) {
    expect(categoryCopy(category, locale)).toEqual({ name: category.name[locale], description: category.description[locale] });
  }
  for (const seed of catalogSeedItems) expect(productCopy(listing(seed), locale)).toEqual(visitorCopy(seed, locale));
});
