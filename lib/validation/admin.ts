import { z } from "zod";
import { adminLocales, locales, type Locale } from "@/lib/types";
import { copyFieldLimits, dropOrphanedText, generatedTitle, normalizeText, textFields, translatedLimit, type ListingText, type ListingTranslation, type ListingTranslations, type TextField } from "@/lib/listing-content";
import { isManagedMediaKey, mediaTypes } from "@/lib/images/paths";

export const adminLoginSchema = z.object({ password: z.string().min(8).max(200) });

const optionalHttpUrlSchema = z.string().trim().max(500).refine((value) => {
  if (!value) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
});

export const siteSettingsAdminSchema = z.object({
  defaultLocale: z.enum(adminLocales),
  contactEmail: z.string().trim().email().max(180),
  location: z.string().trim().max(120),
  whatsappUrl: optionalHttpUrlSchema,
  wechatId: z.string().trim().max(120),
  instagramUrl: optionalHttpUrlSchema,
  xiaohongshuUrl: optionalHttpUrlSchema,
});

export const catalogCategoryAdminSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(3).max(80),
  nameZhHant: z.string().trim().min(1).max(80),
  nameZhHans: z.string().trim().min(1).max(80),
  nameEn: z.string().trim().min(1).max(80),
  descriptionZhHant: z.string().trim().max(500),
  descriptionZhHans: z.string().trim().max(500),
  descriptionEn: z.string().trim().max(500),
  displayOrder: z.coerce.number().int().min(0).max(999),
  isDefault: z.boolean(),
  isActive: z.boolean(),
});

export const mediaCleanupSchema = z.object({
  storageKeys: z.array(z.string().max(600).refine(isManagedMediaKey)).max(12),
});

export const uploadRequestSchema = z.object({ types: z.array(z.enum(mediaTypes)).min(1).max(12) });

const adminImageSchema = z.object({
  src: z.string().trim().min(1).max(600),
  storageKey: z.string().trim().max(600).nullable().optional(),
  width: z.number().int().positive().max(20000).nullable().optional(),
  height: z.number().int().positive().max(20000).nullable().optional(),
});

const adminImagesSchema = z.string().trim().max(50_000).transform((value, context) => {
  if (!value) return undefined;
  try {
    const parsed = z.array(adminImageSchema).max(12).safeParse(JSON.parse(value));
    if (parsed.success) return parsed.data;
    context.addIssue({ code: "custom", message: "The product image list is invalid." });
  } catch {
    context.addIssue({ code: "custom", message: "The product image list is invalid." });
  }
  return z.NEVER;
});

// A blank field explicitly clears a value. Omit unusable optional details from
// the update instead of rejecting the entire listing or writing invalid data.
const optionalShortText = (max: number) => z.string().trim().max(max).optional().catch(undefined);
// Browsers submit CRLF line breaks. Store LF so saved text matches the editor.
const optionalCopy = (max: number) => z.string().transform(normalizeText).pipe(z.string().max(max)).optional();

const textFieldSchema = z.enum(textFields as [TextField, ...TextField[]]);
const translationSchema = z.object({
  text: z.partialRecord(textFieldSchema, z.string().transform(normalizeText)),
  fingerprints: z.partialRecord(textFieldSchema, z.string().max(20)),
}).superRefine((translation, context) => {
  for (const [field, value] of Object.entries(translation.text)) {
    if (Array.from(value ?? "").length > translatedLimit(field as TextField)) context.addIssue({ code: "custom", path: ["text", field], message: "The translation is too long." });
  }
});

const translationsSchema = z.string().max(900_000).transform((value, context): ListingTranslations | undefined => {
  if (!value) return undefined;
  try {
    const parsed = z.partialRecord(z.enum(locales), translationSchema).safeParse(JSON.parse(value));
    if (parsed.success) return parsed.data;
  } catch { /* reported below */ }
  context.addIssue({ code: "custom", message: "The translations are invalid." });
  return z.NEVER;
});

const optionalMeasurement = (schema: z.ZodNumber) => z.preprocess(
  (value) => typeof value === "string" ? value.trim() && Number(value) : value,
  z.literal("").or(schema).optional().catch(undefined),
);
const optionalNumber = (min: number, max: number) => optionalMeasurement(z.number().min(min).max(max));
const optionalInteger = (min: number, max: number) => optionalMeasurement(z.number().int().min(min).max(max));
const optionalDate = z.string().trim().pipe(z.literal("").or(z.iso.date())).optional().catch(undefined);
const priceAmountSchema = z.string().trim().regex(/^\d{1,8}(?:\.\d{1,2})?$/)
  .refine((value) => Math.round(Number(value) * 100) <= 2_147_483_647)
  .catch("");

export const putterAdminSchema = z.object({
  id: z.string().uuid().optional(),
  catalogCategoryId: z.string().uuid(),
  brand: z.string().trim().min(1).max(100),
  model: z.string().trim().min(1).max(120),
  modelFamily: optionalShortText(120),
  category: optionalShortText(120),
  releaseYear: optionalInteger(1900, 2100),
  productCode: optionalShortText(120),
  releaseDate: optionalDate,
  releaseEvent: optionalShortText(160),
  edition: optionalShortText(160),
  colorway: optionalShortText(160),
  material: optionalShortText(160),
  bagType: optionalShortText(120),
  dividerTop: optionalShortText(120),
  strapSystem: optionalShortText(160),
  pocketCount: optionalInteger(0, 50),
  weightPounds: optionalNumber(0, 50),
  featureSummary: optionalShortText(2000),
  headcoverFit: optionalShortText(120),
  handedness: optionalShortText(80),
  closureType: optionalShortText(120),
  accessoryType: optionalShortText(120),
  dimensions: optionalShortText(160),
  weightGrams: optionalNumber(0, 10000),
  galleryOrigin: optionalShortText(160),
  headStyle: optionalShortText(120),
  headMaterial: optionalShortText(120),
  finish: optionalShortText(120),
  neckType: optionalShortText(120),
  alignmentAid: optionalShortText(160),
  lengthInches: optionalNumber(20, 60),
  loftDegrees: optionalNumber(-10, 20),
  lieDegrees: optionalNumber(40, 90),
  headWeightGrams: optionalInteger(100, 1000),
  shaft: optionalShortText(160),
  grip: optionalShortText(160),
  headcover: optionalShortText(160),
  paintFill: optionalShortText(160),
  coaStatus: optionalShortText(80),
  serialNumber: optionalShortText(160),
  conditionScore: optionalNumber(0, 10),
  location: optionalShortText(120),
  provenanceSummary: optionalShortText(5000),
  title: optionalCopy(copyFieldLimits.title),
  subtitle: optionalCopy(copyFieldLimits.subtitle),
  overview: optionalCopy(copyFieldLimits.overview),
  collectorNotes: optionalCopy(copyFieldLimits.collectorNotes),
  conditionNotes: optionalCopy(copyFieldLimits.conditionNotes),
  provenanceText: optionalCopy(copyFieldLimits.provenanceText),
  includedItems: optionalCopy(copyFieldLimits.includedItems),
  seoTitle: optionalCopy(copyFieldLimits.seoTitle),
  seoDescription: optionalCopy(copyFieldLimits.seoDescription),
  translationsJson: translationsSchema.optional(),
  status: z.enum(["available", "reserved", "sold", "display_only", "private"]).catch("private"),
  priceMode: z.enum(["hidden", "amount", "on_request"]).catch("hidden"),
  priceAmount: priceAmountSchema,
  priceCurrency: z.string().trim().regex(/^[a-z]{3}$/i).catch("HKD"),
  imagesJson: adminImagesSchema.optional(),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isPublished: z.boolean().default(false),
}).superRefine((data, context) => {
  if (data.priceMode === "amount" && data.priceAmount === "") {
    context.addIssue({ code: "custom", path: ["priceAmount"], message: "Enter an amount when the price is shown." });
  }
}).transform(({ translationsJson, ...data }) => {
  const title = data.title || generatedTitle(data.brand, data.model);
  const source = { ...data, title } as ListingText;
  const translations: ListingTranslations | undefined = translationsJson && Object.fromEntries(
    (Object.entries(translationsJson) as [Locale, ListingTranslation][]).map(([locale, translation]) => [locale, dropOrphanedText(source, translation)]),
  );
  return { ...data, title, translations };
});

export const translateRequestSchema = z.object({
  locale: z.enum(locales),
  context: z.object({ brand: z.string().max(100), model: z.string().max(120), category: z.string().max(80) }),
  fields: z.partialRecord(textFieldSchema, z.string().trim().min(1).max(6000))
    .refine((fields) => Object.keys(fields).length > 0),
});
