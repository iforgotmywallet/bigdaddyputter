import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb, hasDatabase } from "@/db/client";
import { inquiries, putterImages, putters, putterTranslations, testimonials } from "@/db/schema";
import { samplePutters } from "@/lib/data/sample-putters";
import { bundledProductCopy } from "@/lib/i18n/catalogue";
import { listingContent, listingTitle, ORIGINAL_LOCALE } from "@/lib/listing-content";
import { visitorOnlyLocales, type AdminLocale } from "@/lib/types";

export async function getAdminPutters(locale: AdminLocale) {
  if (!hasDatabase()) return samplePutters.map((putter) => ({ id: putter.id, slug: putter.slug, brand: putter.brand, model: putter.model, title: putter.translations[locale].title, catalogCategoryId: putter.catalogCategoryId ?? null, status: putter.status, isFeatured: putter.isFeatured, isPublished: putter.isPublished, displayOrder: putter.displayOrder, updatedAt: new Date(putter.updatedAt) }));
  const db = getDb();
  const [rows, translations] = await Promise.all([
    db.select({ id: putters.id, slug: putters.slug, brand: putters.brand, model: putters.model, catalogCategoryId: putters.catalogCategoryId, status: putters.status, isFeatured: putters.isFeatured, isPublished: putters.isPublished, displayOrder: putters.displayOrder, updatedAt: putters.updatedAt })
      .from(putters).orderBy(desc(putters.updatedAt)),
    db.select().from(putterTranslations),
  ]);
  // Same title as the editor shows, so the list always matches what was typed.
  return rows.map((row) => ({ ...row, title: listingTitle(row, listingContent(row, translations.filter((item) => item.putterId === row.id), locale)) }));
}

export async function getAdminPutterEditor(id: string, locale: AdminLocale = "en") {
  if (!hasDatabase()) {
    const sample = samplePutters.find((putter) => putter.id === id);
    if (!sample) return null;
    return {
      ...sample,
      content: listingContent(sample, Object.entries(sample.translations).map(([key, copy]) => ({ locale: key, ...copy })), locale),
      images: sample.images.map((image) => ({ src: image.src, width: image.width, height: image.height, storageKey: null })),
    };
  }
  const db = getDb();
  const [record] = await db.select().from(putters).where(eq(putters.id, id)).limit(1);
  if (!record) return null;
  const [translations, images] = await Promise.all([
    db.select().from(putterTranslations).where(eq(putterTranslations.putterId, id)),
    db.select().from(putterImages).where(eq(putterImages.putterId, id)).orderBy(asc(putterImages.sortOrder)),
  ]);
  // Older curated listings show translations that ship with the site. Bring them
  // into the editor so the owner reviews exactly what visitors see.
  const english = translations.find((row) => row.locale === "en");
  const bundled = english && !translations.some((row) => row.locale === ORIGINAL_LOCALE)
    ? visitorOnlyLocales.filter((key) => !translations.some((row) => row.locale === key))
      .map((key) => ({ locale: key, ...bundledProductCopy(record.slug, english, key) }))
    : [];
  return {
    ...record,
    content: listingContent(record, [...translations, ...bundled], locale),
    images: images.map((image) => ({ src: image.src, storageKey: image.storageKey, width: image.width, height: image.height })),
  };
}

export async function getDashboardCounts() {
  if (!hasDatabase()) return { total: samplePutters.length, available: samplePutters.filter((p) => p.status === "available").length, reserved: samplePutters.filter((p) => p.status === "reserved").length, sold: samplePutters.filter((p) => p.status === "sold").length, privateCount: 0, inquiries: 0 };
  const db = getDb();
  const [putterCounts, inquiryCount] = await Promise.all([
    db.select({ status: putters.status, count: sql<number>`count(*)::int` }).from(putters).groupBy(putters.status),
    db.select({ count: sql<number>`count(*)::int` }).from(inquiries).where(eq(inquiries.status, "new")),
  ]);
  const count = (status: string) => putterCounts.find((row) => row.status === status)?.count ?? 0;
  return { total: putterCounts.reduce((sum, row) => sum + row.count, 0), available: count("available"), reserved: count("reserved"), sold: count("sold"), privateCount: count("private"), inquiries: inquiryCount[0]?.count ?? 0 };
}

export async function getAdminTestimonials() { if (!hasDatabase()) return []; return getDb().select().from(testimonials).orderBy(testimonials.displayOrder); }
