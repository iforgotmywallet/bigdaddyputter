import { specificationFieldsForCategory } from "@/lib/category-specifications";
import { adminLocales, locales, type AdminLocale, type Locale } from "@/lib/types";

// The owner writes each field once, in Chinese or English. That text is stored
// under this key, next to one row for each visitor language.
export const ORIGINAL_LOCALE = "original";

export const copyFieldLimits = { title: 180, subtitle: 240, overview: 6000 } as const;

// The owner's private notes. They are written once, never translated and never sent to visitors.
export const internalNoteFields = ["collectorNotes", "conditionNotes", "includedItems", "provenanceText"] as const;
export type InternalNoteField = (typeof internalNoteFields)[number];
export type InternalNotes = Partial<Record<InternalNoteField, string>>;
export const internalNoteLimit = 6000;

const generalSpecificationLimits = { model: 120, modelFamily: 120, category: 120, location: 120 } as const;
const putterSpecificationLimits = {
  headStyle: 120, headMaterial: 120, finish: 120, neckType: 120, alignmentAid: 160,
  shaft: 160, grip: 160, headcover: 160, paintFill: 160,
} as const;
export const categorySpecificationLimits = {
  releaseEvent: 160, edition: 160, colorway: 160, material: 160, bagType: 120, dividerTop: 120, strapSystem: 160,
  featureSummary: 2000, headcoverFit: 120, handedness: 80, closureType: 120, accessoryType: 120, dimensions: 160, galleryOrigin: 160,
} as const;

export const specificationFieldLimits = { ...generalSpecificationLimits, ...putterSpecificationLimits, ...categorySpecificationLimits } as const;
export const textFieldLimits = { ...copyFieldLimits, ...specificationFieldLimits } as const;

export type CopyField = keyof typeof copyFieldLimits;
export type SpecificationTextField = keyof typeof specificationFieldLimits;
export type TextField = keyof typeof textFieldLimits;
export type ListingText = Partial<Record<TextField, string>>;
export type SpecificationText = Partial<Record<SpecificationTextField, string>>;

export const copyFields = Object.keys(copyFieldLimits) as CopyField[];
export const specificationTextFields = Object.keys(specificationFieldLimits) as SpecificationTextField[];
export const textFields = [...copyFields, ...specificationTextFields] as TextField[];

export interface ListingTranslation {
  text: ListingText;
  /** Fingerprint of the original text each field was translated from. */
  fingerprints: Partial<Record<TextField, string>>;
}
export type ListingTranslations = Partial<Record<Locale, ListingTranslation>>;
export interface ListingContent { original: ListingText; translations: ListingTranslations }

/** Translations are often longer than the original, so short values get extra room. */
export function translatedLimit(field: TextField) {
  return field in copyFieldLimits ? textFieldLimits[field] : Math.max(240, textFieldLimits[field] * 2);
}

export function clipText(value: string, limit: number) {
  const characters = Array.from(value);
  return characters.length > limit ? characters.slice(0, limit).join("") : value;
}

export function normalizeText(value: string | null | undefined) {
  return (value ?? "").replace(/\r\n?/g, "\n").trim();
}

export function fingerprint(value: string) {
  let first = 0xdeadbeef;
  let second = 0x41c6ce57;
  for (const character of normalizeText(value)) {
    const code = character.codePointAt(0)!;
    first = Math.imul(first ^ code, 2654435761);
    second = Math.imul(second ^ code, 1597334677);
  }
  first = Math.imul(first ^ (first >>> 16), 2246822507) ^ Math.imul(second ^ (second >>> 13), 3266489909);
  second = Math.imul(second ^ (second >>> 16), 2246822507) ^ Math.imul(first ^ (first >>> 13), 3266489909);
  return (4294967296 * (2097151 & second) + (first >>> 0)).toString(36);
}

export function generatedTitle(brand: string, model: string) {
  return clipText(`${brand.trim()} ${model.trim()}`.trim(), copyFieldLimits.title);
}

export function listingTitle(record: { brand: string; model: string }, content: ListingContent) {
  return content.original.title || generatedTitle(record.brand, record.model);
}

/** Readable page address made unique by the item's own id, e.g. scotty-cameron-newport-2-1a2b3c4d. */
export function listingSlug(brand: string, model: string, category: string, id: string) {
  const words = `${brand} ${model}`.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const base = words.slice(0, 100).replace(/^-+|-+$/g, "") || category;
  return `${base}-${id.slice(0, 8)}`;
}

export function textFieldsForCategory(slug: string): TextField[] {
  const specific = slug === "putters"
    ? Object.keys(putterSpecificationLimits)
    : specificationFieldsForCategory(slug).filter((field) => field in categorySpecificationLimits);
  return [...copyFields, ...Object.keys(generalSpecificationLimits), ...specific] as TextField[];
}

export function isCategorySpecification(field: string): field is keyof typeof categorySpecificationLimits {
  return field in categorySpecificationLimits;
}

export type FieldState = "empty" | "missing" | "outdated" | "current";

export function fieldState(source: string | undefined, translation: ListingTranslation | undefined, field: TextField): FieldState {
  const original = normalizeText(source);
  const translated = normalizeText(translation?.text[field]);
  const basis = translation?.fingerprints[field];
  if (!original) return translated && basis ? "outdated" : "empty";
  if (!translated) return "missing";
  return basis && basis !== fingerprint(original) ? "outdated" : "current";
}

/** Text whose original was deleted must not stay visible in the other languages. */
export function dropOrphanedText(source: ListingText, translation: ListingTranslation): ListingTranslation {
  const text = { ...translation.text };
  const fingerprints = { ...translation.fingerprints };
  for (const field of textFields) {
    if (!normalizeText(source[field]) && fingerprints[field]) delete text[field];
    if (!normalizeText(text[field])) {
      delete text[field];
      delete fingerprints[field];
    }
  }
  return { text, fingerprints };
}

type StoredTranslation = { locale: string; specifications?: SpecificationText | null; sourceFingerprints?: Partial<Record<TextField, string>> | null }
  & Partial<Record<CopyField | InternalNoteField, string | null>>;
type StoredListing = { brand: string; model: string; categorySpecifications?: object | null }
  & Partial<Record<Exclude<SpecificationTextField, "model" | keyof typeof categorySpecificationLimits>, string | null>>;

function storedText(row: StoredTranslation): ListingText {
  const values: ListingText = {};
  // Rows can still hold values for fields that are no longer translated.
  for (const field of specificationTextFields) values[field] = normalizeText(row.specifications?.[field]);
  for (const field of copyFields) values[field] = normalizeText(row[field]);
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value));
}

/** Older listings kept these notes once per language, so fall back to the language the owner uses. */
export function internalNotes(rows: StoredTranslation[], preferred: AdminLocale): InternalNotes {
  const ordered = [ORIGINAL_LOCALE, preferred, ...adminLocales].map((locale) => rows.find((row) => row.locale === locale));
  return Object.fromEntries(internalNoteFields.map((field) => [field, normalizeText(ordered.find((row) => normalizeText(row?.[field]))?.[field])]));
}

/** Whether a certificate or serial field holds a real entry rather than a way of writing "none". */
export function isOnRecord(value: string | null | undefined) {
  const text = normalizeText(value).replace(/[.。]+$/, "");
  return Boolean(text) && !/^(?:no|none|nil|wu|n\/?a|not included|无|無|没有|沒有|未有|[-–—/]+)$/i.test(text);
}

/** Turn stored rows into the single original plus one editable copy per language. */
export function listingContent(record: StoredListing, rows: StoredTranslation[], preferred: AdminLocale): ListingContent {
  const savedOriginal = rows.find((row) => row.locale === ORIGINAL_LOCALE);
  // Listings saved before originals existed: start from their most complete language.
  const source = savedOriginal ?? adminLocales
    .map((locale) => rows.find((row) => row.locale === locale))
    .filter((row): row is StoredTranslation => Boolean(row))
    .sort((a, b) => copyFields.filter((field) => normalizeText(b[field])).length - copyFields.filter((field) => normalizeText(a[field])).length
      || Number(b.locale === preferred) - Number(a.locale === preferred))[0];

  const original: ListingText = source ? storedText(source) : {};
  for (const field of specificationTextFields) {
    const holder = (isCategorySpecification(field) ? record.categorySpecifications ?? {} : record) as Record<string, unknown>;
    const value = holder[field];
    original[field] = typeof value === "string" ? normalizeText(value) : "";
  }
  const fallback = generatedTitle(record.brand, record.model);
  const effective = { ...original, title: original.title || fallback };
  if (original.title === fallback) original.title = "";

  const translations: ListingTranslations = {};
  for (const locale of locales) {
    const row = rows.find((item) => item.locale === locale);
    if (!row) continue;
    const text = storedText(row);
    const fingerprints = Object.fromEntries(Object.entries(row.sourceFingerprints ?? {}).filter(([field]) => field in textFieldLimits)) as ListingTranslation["fingerprints"];
    if (!savedOriginal) {
      // Blank titles used to be filled with maker and model. That still reads well in English,
      // but in Chinese it is not a translation of the title the owner wrote.
      if (locale !== "en" && original.title && text.title === fallback) delete text.title;
      for (const field of textFields) if (text[field] && effective[field]) fingerprints[field] = fingerprint(effective[field]);
    }
    translations[locale] = { text, fingerprints };
  }
  return { original, translations };
}

