import type { SpecificationText } from "@/lib/listing-content";

export const adminLocales = ["zh-hant", "zh-hans", "en"] as const;
export type AdminLocale = (typeof adminLocales)[number];
export const visitorOnlyLocales = ["vi", "th", "ms", "id"] as const;
export type VisitorOnlyLocale = (typeof visitorOnlyLocales)[number];
export const locales = [...adminLocales, ...visitorOnlyLocales] as const;
export type Locale = (typeof locales)[number];

export const putterStatuses = ["available", "reserved", "sold", "display_only", "private"] as const;
/** Statuses listed in the Collection. Not-for-sale pieces ("display_only") appear only in the Showcase. */
export const collectionStatuses = ["available", "reserved", "sold"] as const;
export type PutterStatus = (typeof putterStatuses)[number];
export type PublicPutterStatus = Exclude<PutterStatus, "private">;
export type PriceMode = "hidden" | "amount" | "on_request";

export type LocalizedText = Record<AdminLocale, string>;

export interface CatalogCategory {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  displayOrder: number;
  isDefault: boolean;
  isActive: boolean;
}

export interface CategorySpecifications {
  productCode?: string;
  releaseDate?: string;
  releaseEvent?: string;
  edition?: string;
  colorway?: string;
  material?: string;
  bagType?: string;
  dividerTop?: string;
  strapSystem?: string;
  pocketCount?: number;
  weightPounds?: number;
  featureSummary?: string;
  headcoverFit?: string;
  handedness?: string;
  closureType?: string;
  accessoryType?: string;
  dimensions?: string;
  weightGrams?: number;
  galleryOrigin?: string;
}

export interface PutterImage {
  id: string;
  src: string;
  alt: LocalizedText;
  width: number;
  height: number;
  sortOrder: number;
  isPrimary: boolean;
}

export interface PutterTranslation {
  title: string;
  subtitle: string;
  overview: string;
  collectorNotes: string;
  conditionNotes: string;
  provenanceText: string;
  includedItems: string;
  seoTitle: string;
  seoDescription: string;
}

export interface Putter {
  id: string;
  slug: string;
  brand: string;
  model: string;
  modelFamily?: string;
  releaseYear?: number;
  category?: string;
  catalogCategoryId?: string;
  catalogCategory?: CatalogCategory;
  categorySpecifications?: CategorySpecifications;
  status: PutterStatus;
  headStyle?: string;
  headMaterial?: string;
  finish?: string;
  neckType?: string;
  alignmentAid?: string;
  lengthInches?: number;
  loftDegrees?: number;
  lieDegrees?: number;
  headWeightGrams?: number;
  shaft?: string;
  grip?: string;
  headcover?: string;
  paintFill?: string;
  coaStatus?: string;
  serialNumber?: string;
  conditionScore?: number;
  priceMode: PriceMode;
  priceCents?: number;
  priceCurrency?: string;
  location?: string;
  provenanceSummary?: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isPublished: boolean;
  displayOrder: number;
  publishedAt?: string;
  updatedAt: string;
  translations: Record<AdminLocale, PutterTranslation> & Partial<Record<VisitorOnlyLocale, PutterTranslation>>;
  /** Saved specification translations that still match the item's current values. */
  specificationTranslations?: Partial<Record<Locale, SpecificationText>>;
  images: PutterImage[];
  tags: string[];
}

export interface CollectionFilters {
  status?: string;
  brand?: string;
  modelFamily?: string;
  headStyle?: string;
  material?: string;
  condition?: string;
  year?: number;
  category?: string;
  search?: string;
  sort: "featured" | "newest" | "model" | "year" | "price" | "availability";
  page: number;
}

export interface SiteSettings {
  brandName: string;
  logoText: string;
  defaultLocale: AdminLocale;
  announcementEnabled: boolean;
  announcement: LocalizedText;
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  heroImageSrc: string;
  ownerImageSrc: string;
  contactEmail: string;
  whatsappUrl?: string;
  wechatId?: string;
  wechatQrSrc?: string;
  instagramUrl?: string;
  xiaohongshuUrl?: string;
  location: string;
}
