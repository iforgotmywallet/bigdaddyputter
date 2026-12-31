"use server";

import { compare } from "bcryptjs";
import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getDb, hasDatabase } from "@/db/client";
import { catalogCategories, inquiries, putterImages, putters, putterTranslations, siteSettings, testimonials } from "@/db/schema";
import { clearAdminSession, createAdminSession, requireAdmin } from "@/lib/auth/session";
import { publicAdminLogoutDestination } from "@/lib/auth/admin-access";
import { adminLoginSchema, catalogCategoryAdminSchema, putterAdminSchema, siteSettingsAdminSchema } from "@/lib/validation/admin";
import { getAdminLanguage } from "@/lib/admin-language";
import { getAdminMessages } from "@/lib/admin-i18n";
import { MEDIA_ORIGIN } from "@/lib/images/bucket";
import { deleteUnreferencedMedia } from "@/lib/images/media-cleanup";
import { isApprovedImageSource, isManagedMediaKey, isVideoSource } from "@/lib/images/paths";
import { getAdminPutterEditor } from "@/db/queries/admin";
import { copyFields, fieldState, internalNoteFields, listingSlug, ORIGINAL_LOCALE, specificationTextFields, textFieldsForCategory, type ListingContent, type ListingText, type ListingTranslation } from "@/lib/listing-content";
import { locales, type AdminLocale } from "@/lib/types";
import { isAdminLocale, isLocale } from "@/lib/locale-selection";
import { LOCALE_PREFERENCE_COOKIE } from "@/lib/locale-preference";
import { BRAND_NAME, BRAND_SHORT_NAME } from "@/lib/constants";
import { buildCategorySpecifications } from "@/lib/category-specifications";

export interface AdminActionState { status: "idle" | "error" | "success"; message: string; errors?: Record<string, string>; }

function adminLocaleFrom(formData: FormData): AdminLocale {
  const value = String(formData.get("adminLocale"));
  return isAdminLocale(value) ? value : "en";
}

export async function loginAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  const locale = adminLocaleFrom(formData);
  const loginMessages = getAdminMessages(locale).login;
  const result = adminLoginSchema.safeParse({ password: formData.get("password") });
  if (!result.success) return { status: "error", message: loginMessages.invalid };
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash || !process.env.ADMIN_SESSION_SECRET) { console.error("Admin authentication environment variables are missing"); return { status: "error", message: loginMessages.notConfigured }; }
  if (!(await compare(result.data.password, hash))) return { status: "error", message: loginMessages.invalid };
  await createAdminSession(); redirect("/admin");
}

export async function logoutAction() { await clearAdminSession(); redirect("/admin/login"); }

export async function logoutAdminFromPublicAction(formData: FormData) {
  const locale = String(formData.get("adminLocale"));
  const destination = publicAdminLogoutDestination(isLocale(locale) ? locale : "en", String(formData.get("destination") ?? ""));
  await clearAdminSession();
  redirect(destination);
}

function toObject(formData: FormData) { return { ...Object.fromEntries(formData.entries()), isFeatured: formData.get("isFeatured") === "on", isNewArrival: formData.get("isNewArrival") === "on", isPublished: formData.get("isPublished") === "on" }; }
function refreshCollectionItem(slug: string) {
  // The catalogue appears across the homepage, showcase, availability, new-arrivals,
  // category, and detail routes. Invalidating the locale layout covers the whole
  // public subtree instead of allowing one statically generated tab to stay stale.
  revalidatePath("/[locale]", "layout");
  revalidatePath("/sitemap.xml");
  for (const locale of locales) revalidatePath(`/${locale}/collection/${slug}`);
}
function emptyToNull<T>(value: T | "") { return value === "" ? null : value; }

function translationRow(putterId: string, locale: string, text: ListingText, fingerprints: ListingTranslation["fingerprints"], specifications: ListingText) {
  const copy = Object.fromEntries(copyFields.map((field) => [field, text[field] || null])) as Record<(typeof copyFields)[number], string | null>;
  return { putterId, locale, ...copy, title: text.title ?? "", specifications, sourceFingerprints: fingerprints };
}

export async function savePutterAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireAdmin();
  const editorMessages = getAdminMessages(adminLocaleFrom(formData)).putterEditor;
  const result = putterAdminSchema.safeParse(toObject(formData));
  if (!result.success) {
    const fields = result.error.flatten().fieldErrors;
    if ("translationsJson" in fields) return { status: "error", message: editorMessages.errors.invalidTranslations };
    if (fields.imagesJson) return { status: "error", message: editorMessages.errors.invalidImages };
    return { status: "error", message: editorMessages.errors.reviewFields, errors: Object.fromEntries(Object.keys(fields).map((key) => [key, editorMessages.errors.invalidField])) };
  }
  if (!hasDatabase()) return { status: "error", message: editorMessages.errors.databaseRequired };
  const data = result.data; const db = getDb();
  const [selectedCategory] = await db.select({ id: catalogCategories.id, slug: catalogCategories.slug }).from(catalogCategories).where(and(eq(catalogCategories.id, data.catalogCategoryId), eq(catalogCategories.isActive, true))).limit(1);
  if (!selectedCategory) return { status: "error", message: editorMessages.errors.reviewFields, errors: { catalogCategoryId: editorMessages.errors.invalidField } };
  const isPutter = selectedCategory.slug === "putters";
  const invalidImage = data.imagesJson?.find((image) => !isApprovedImageSource(image.src, MEDIA_ORIGIN) || (image.storageKey && !isManagedMediaKey(image.storageKey)));
  if (invalidImage) return { status: "error", message: editorMessages.errors.invalidImages };
  const values = {
    catalogCategoryId: data.catalogCategoryId,
    brand: data.brand,
    model: data.model,
    modelFamily: emptyToNull(data.modelFamily),
    category: emptyToNull(data.category),
    releaseYear: emptyToNull(data.releaseYear),
    categorySpecifications: buildCategorySpecifications(selectedCategory.slug, data),
    status: data.status,
    headStyle: isPutter ? emptyToNull(data.headStyle) : null,
    headMaterial: isPutter ? emptyToNull(data.headMaterial) : null,
    finish: isPutter ? emptyToNull(data.finish) : null,
    neckType: isPutter ? emptyToNull(data.neckType) : null,
    alignmentAid: isPutter ? emptyToNull(data.alignmentAid) : null,
    lengthInches: isPutter ? emptyToNull(data.lengthInches) : null,
    headWeightGrams: isPutter ? emptyToNull(data.headWeightGrams) : null,
    shaft: isPutter ? emptyToNull(data.shaft) : null,
    grip: isPutter ? emptyToNull(data.grip) : null,
    headcover: isPutter ? emptyToNull(data.headcover) : null,
    paintFill: isPutter ? emptyToNull(data.paintFill) : null,
    coaStatus: emptyToNull(data.coaStatus),
    serialNumber: emptyToNull(data.serialNumber),
    conditionScore: emptyToNull(data.conditionScore),
    location: emptyToNull(data.location),
    provenanceSummary: emptyToNull(data.provenanceSummary),
    priceMode: data.priceMode,
    priceCents: data.priceAmount === "" ? null : Math.round(Number(data.priceAmount) * 100),
    priceCurrency: data.priceCurrency.toUpperCase(),
    isFeatured: data.isFeatured,
    isNewArrival: data.isNewArrival,
    isPublished: data.isPublished,
    updatedAt: new Date(),
  };
  const id = data.id ?? randomUUID();
  // The address is set once, so links people have shared keep working after a rename.
  let slug = listingSlug(data.brand, data.model, selectedCategory.slug, id);
  let previousImages: Array<{ storageKey: string | null }> = [];
  try {
    if (data.id) {
      const [existing] = await db.select({ slug: putters.slug }).from(putters).where(eq(putters.id, data.id)).limit(1);
      if (!existing) return { status: "error", message: editorMessages.errors.saveFailed };
      slug = existing.slug;
    }
    previousImages = data.id && data.imagesJson ? await db.select({ storageKey: putterImages.storageKey }).from(putterImages).where(eq(putterImages.putterId, data.id)) : [];
    const putterMutation = data.id
      ? db.update(putters).set({ ...values, publishedAt: data.isPublished ? sql`coalesce(${putters.publishedAt}, now())` : null }).where(eq(putters.id, data.id))
      : db.insert(putters).values({ id, slug, ...values, publishedAt: data.isPublished ? new Date() : null });
    // drizzle/neon-http batches execute as one non-interactive Neon transaction.
    const mutations: BatchItem<"pg">[] = [putterMutation];

    // Specifications in the original language live in the item's own columns.
    // The owner's private notes are kept once, with the original.
    const original = {
      ...translationRow(id, ORIGINAL_LOCALE, data, {}, {}),
      ...Object.fromEntries(internalNoteFields.map((field) => [field, data[field] || null])),
    };
    if (data.translations) {
      const allowed = new Set<string>(textFieldsForCategory(selectedCategory.slug));
      const pick = <T,>(values: Record<string, T>, names: Iterable<string>) => Object.fromEntries([...names].filter((name) => allowed.has(name) && values[name]).map((name) => [name, values[name]]));
      const translated = locales.flatMap((locale) => {
        const translation = data.translations?.[locale];
        const text = pick(translation?.text ?? {}, allowed) as ListingText;
        return translation && Object.keys(text).length ? [translationRow(id, locale, text, pick(translation.fingerprints, Object.keys(text)), pick(text, specificationTextFields))] : [];
      });
      mutations.push(db.delete(putterTranslations).where(eq(putterTranslations.putterId, id)), db.insert(putterTranslations).values([original, ...translated]));
    } else {
      mutations.push(db.insert(putterTranslations).values(original).onConflictDoUpdate({ target: [putterTranslations.putterId, putterTranslations.locale], set: original }));
    }

    // Only an explicit media list replaces photos and videos. An omitted list leaves them intact.
    if (data.imagesJson) {
      const alt = (locale: (typeof locales)[number]) => {
        const translation = data.translations?.[locale];
        return fieldState(data.title, translation, "title") === "current" ? translation!.text.title! : data.title;
      };
      const cover = data.imagesJson.findIndex((image) => !isVideoSource(image.src));
      mutations.push(db.delete(putterImages).where(eq(putterImages.putterId, id)));
      if (data.imagesJson.length) mutations.push(db.insert(putterImages).values(data.imagesJson.map((image, index) => ({
        putterId: id, src: image.src, storageKey: image.storageKey || null,
        width: image.width || null, height: image.height || null,
        sortOrder: index, isPrimary: index === cover,
        altZhHant: alt("zh-hant"), altZhHans: alt("zh-hans"), altEn: alt("en"),
      }))));
    }
    await db.batch(mutations as [BatchItem<"pg">, ...BatchItem<"pg">[]]);
  } catch (error) {
    console.error("Could not save putter atomically", error);
    return { status: "error", message: editorMessages.errors.saveFailed };
  }
  const retainedKeys = new Set(data.imagesJson?.map((image) => image.storageKey).filter(Boolean));
  const removedKeys = previousImages.map((image) => image.storageKey).filter((key): key is string => Boolean(key) && !retainedKeys.has(key));
  try {
    const cleanup = await deleteUnreferencedMedia(removedKeys);
    cleanup.failed.forEach((key) => console.error(`Could not delete media file ${key}`));
  } catch (error) {
    console.error("Could not clean up removed media files", error);
  }
  refreshCollectionItem(slug); redirect(`/admin/putters/${id}?saved=1`);
}

export interface ImportedListing { brand: string; catalogCategoryId: string | null; content: ListingContent }

/** Visitor-facing text only. Photos, price, measurements and the internal record belong to the physical item. */
export async function importListingTextAction(id: string): Promise<ImportedListing | null> {
  await requireAdmin();
  const source = await getAdminPutterEditor(String(id));
  if (!source) return null;
  return { brand: source.brand, catalogCategoryId: source.catalogCategoryId ?? null, content: source.content };
}

export async function deletePutterAction(formData: FormData) {
  await requireAdmin(); if (!hasDatabase()) return;
  const id = String(formData.get("id")); const slug = String(formData.get("slug")); const confirmation = String(formData.get("confirmation"));
  if (confirmation !== slug) return;
  const images = await getDb().select({ storageKey: putterImages.storageKey }).from(putterImages).where(eq(putterImages.putterId, id));
  const [deleted] = await getDb().delete(putters).where(and(eq(putters.id, id), eq(putters.slug, slug))).returning({ id: putters.id });
  if (!deleted) return;
  const keys = images.map((image) => image.storageKey).filter((key): key is string => Boolean(key));
  try {
    const cleanup = await deleteUnreferencedMedia(keys);
    cleanup.failed.forEach((key) => console.error(`Could not delete media file ${key}`));
  } catch (error) {
    console.error("Could not clean up deleted putter assets", error);
  }
  refreshCollectionItem(slug); redirect("/admin/putters");
}

export async function updateInquiryAction(_previous: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireAdmin();
  const m = (await getAdminLanguage()).messages.inquiries;
  const id = String(formData.get("id")); const status = String(formData.get("status")); const note = String(formData.get("internalNote") ?? "").slice(0, 4000);
  if (!hasDatabase() || !id || !["new", "contacted", "closed"].includes(status)) return { status: "error", message: m.updateFailed };
  try {
    await getDb().update(inquiries).set({ status, internalNote: note || null, updatedAt: new Date() }).where(eq(inquiries.id, id));
  } catch (error) {
    console.error("Unable to update inquiry", error);
    return { status: "error", message: m.updateFailed };
  }
  revalidatePath("/admin", "layout");
  return { status: "success", message: m.updated };
}

export async function saveTestimonialAction(formData: FormData) {
  await requireAdmin(); if (!hasDatabase()) return;
  const quote = String(formData.get("quote") ?? "").trim().slice(0, 2000); const name = String(formData.get("name") ?? "").trim().slice(0, 100); const locale = String(formData.get("locale") ?? "en");
  if (!quote || !name || !["zh-hant", "zh-hans", "en"].includes(locale)) return;
  await getDb().insert(testimonials).values({ quote, name, locale, location: String(formData.get("location") ?? "").slice(0, 120) || null, isPublished: formData.get("isPublished") === "on" }); revalidatePath("/admin/testimonials");
}

export async function saveCatalogCategoryAction(formData: FormData) {
  await requireAdmin();
  if (!hasDatabase()) redirect("/admin/categories?error=1");
  const result = catalogCategoryAdminSchema.safeParse({
    ...Object.fromEntries(formData.entries()),
    isDefault: formData.get("isDefault") === "on",
    isActive: formData.get("isActive") === "on",
  });
  if (!result.success) redirect("/admin/categories?error=1");
  const data = result.data;
  const db = getDb();
  const [current] = data.id ? await db.select().from(catalogCategories).where(eq(catalogCategories.id, data.id)).limit(1) : [];
  if (data.id && !current) redirect("/admin/categories?error=1");
  const isDefault = data.isDefault || Boolean(current?.isDefault);
  const values = {
    slug: data.slug,
    nameZhHant: data.nameZhHant,
    nameZhHans: data.nameZhHans,
    nameEn: data.nameEn,
    descriptionZhHant: data.descriptionZhHant,
    descriptionZhHans: data.descriptionZhHans,
    descriptionEn: data.descriptionEn,
    displayOrder: data.displayOrder,
    isDefault,
    isActive: isDefault || data.isActive,
    updatedAt: new Date(),
  };
  try {
    const mutation = data.id
      ? db.update(catalogCategories).set(values).where(eq(catalogCategories.id, data.id))
      : db.insert(catalogCategories).values(values);
    if (data.isDefault) await db.batch([db.update(catalogCategories).set({ isDefault: false }), mutation]);
    else await mutation;
  } catch (error) {
    console.error("Could not save catalogue category", error);
    redirect("/admin/categories?error=1");
  }
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin/categories");
  redirect("/admin/categories?saved=1");
}

export async function saveSettingsAction(formData: FormData) {
  await requireAdmin(); if (!hasDatabase()) return;
  const result = siteSettingsAdminSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!result.success) redirect("/admin/settings?error=1");
  const values = {
    brandName: BRAND_NAME,
    logoText: BRAND_SHORT_NAME,
    ...result.data,
    whatsappUrl: result.data.whatsappUrl || null,
    wechatId: result.data.wechatId || null,
    instagramUrl: result.data.instagramUrl || null,
    xiaohongshuUrl: result.data.xiaohongshuUrl || null,
    updatedAt: new Date(),
  };
  const [existing] = await getDb().select({ id: siteSettings.id }).from(siteSettings).limit(1);
  if (existing) await getDb().update(siteSettings).set(values).where(eq(siteSettings.id, existing.id)); else await getDb().insert(siteSettings).values(values);
  (await cookies()).set(LOCALE_PREFERENCE_COOKIE, values.defaultLocale, { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  updateTag("site-settings");
  revalidatePath("/", "page");
  revalidatePath("/[locale]", "layout");
  revalidatePath("/admin", "layout");
  redirect("/admin/settings?saved=1");
}
