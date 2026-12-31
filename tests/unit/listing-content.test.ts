import { describe, expect, it } from "vitest";
import { localizedSpecifications } from "@/lib/i18n/catalogue";
import { samplePutters } from "@/lib/data/sample-putters";
import { dropOrphanedText, fieldState, fingerprint, internalNotes, isOnRecord, listingContent, listingSlug, listingTitle, textFieldsForCategory, translatedLimit } from "@/lib/listing-content";
import { slugSchema } from "@/lib/validation/collection";
import { translateRequestSchema } from "@/lib/validation/admin";

const record = { brand: "Scotty Cameron", model: "Timeless", headMaterial: "德国不锈钢", categorySpecifications: null };

describe("listing content", () => {
  it("reports which translations are missing, current or outdated", () => {
    const translation = { text: { title: "Putter" }, fingerprints: { title: fingerprint("推杆") } };
    expect(fieldState("推杆", undefined, "title")).toBe("missing");
    expect(fieldState(" 推杆\r\n", translation, "title")).toBe("current");
    expect(fieldState("新推杆", translation, "title")).toBe("outdated");
    expect(fieldState("", translation, "title")).toBe("outdated");
    expect(fieldState("", undefined, "title")).toBe("empty");
  });

  it("removes a translation when its original was deleted, but keeps text written for one language", () => {
    const result = dropOrphanedText({}, { text: { overview: "Old", subtitle: "Only here" }, fingerprints: { overview: fingerprint("旧") } });
    expect(result).toEqual({ text: { subtitle: "Only here" }, fingerprints: {} });
  });

  it("opens an older listing from its most complete language without marking its translations outdated", () => {
    const content = listingContent(record, [
      { locale: "zh-hant", title: "推桿", subtitle: "規格", overview: "介紹" },
      { locale: "en", title: "Scotty Cameron Timeless", overview: "Overview" },
    ], "en");
    expect(content.original).toMatchObject({ title: "推桿", overview: "介紹", model: "Timeless", headMaterial: "德国不锈钢" });
    expect(fieldState(content.original.overview, content.translations.en, "overview")).toBe("current");
    expect(fieldState(content.original.subtitle, content.translations.en, "subtitle")).toBe("missing");
  });

  it("does not treat an old generated title as a translation", () => {
    const rows = [{ locale: "zh-hant", title: "老虎光面", overview: "介紹" }, { locale: "zh-hans", title: "Scotty Cameron Timeless" }, { locale: "en", title: "Scotty Cameron Timeless" }];
    const content = listingContent(record, rows, "zh-hans");
    expect(fieldState(content.original.title, content.translations.en, "title")).toBe("current");
    expect(listingTitle(record, content)).toBe("老虎光面");
    expect(fieldState(content.original.title, content.translations["zh-hans"], "title")).toBe("missing");
  });

  it("reads the saved original and leaves a generated title blank", () => {
    const content = listingContent(record, [{ locale: "original", title: "Scotty Cameron Timeless" }, { locale: "en", title: "Title", overview: "Longer" }], "en");
    expect(content.original.title).toBe("");
    expect(content.original.overview).toBeUndefined();
  });

  it("builds a readable, unique page address", () => {
    const id = "1a2b3c4d-0000-4000-8000-000000000000";
    expect(listingSlug("Scotty Cameron", " Newport 2 / Circle-T 巡回赛", "putters", id)).toBe("scotty-cameron-newport-2-circle-t-1a2b3c4d");
    expect(listingSlug("品牌", "推杆", "golf-bags", id)).toBe("golf-bags-1a2b3c4d");
    for (const model of ["Édition", "B".repeat(120), `${"B".repeat(85)} C D`]) {
      expect(slugSchema.safeParse(listingSlug("Scotty Cameron", model, "putters", id)).success).toBe(true);
    }
  });

  it("translates only text used by the selected category", () => {
    expect(textFieldsForCategory("putters")).toContain("headMaterial");
    expect(textFieldsForCategory("golf-bags")).not.toContain("headMaterial");
    expect(textFieldsForCategory("golf-bags")).toContain("featureSummary");
  });

  it("shows saved specification translations to visitors", () => {
    const putter = { ...samplePutters[0], headMaterial: "德国不锈钢", specificationTranslations: { vi: { headMaterial: "Thép không gỉ Đức" } } };
    expect(localizedSpecifications(putter, "vi").headMaterial).toBe("Thép không gỉ Đức");
    expect(localizedSpecifications(putter, "th").headMaterial).toBe("德国不锈钢");
  });

  it("gives translated specifications room to grow within the column limits", () => {
    expect(translatedLimit("headMaterial")).toBeGreaterThan(120);
    expect(translatedLimit("title")).toBe(180);
  });

  it("keeps private notes out of the translated text", () => {
    const rows = [
      { locale: "zh-hans", title: "推杆", conditionNotes: "轻微划痕", specifications: { coaStatus: "A-1", headMaterial: "钢" } as never, sourceFingerprints: { conditionNotes: "x", coaStatus: "y", title: "z" } as never },
      { locale: "en", title: "Putter", conditionNotes: "Light marks", includedItems: "Headcover" },
    ];
    const content = listingContent(record, rows, "zh-hans");
    expect(JSON.stringify(content)).not.toMatch(/A-1|轻微划痕|Light marks|conditionNotes|coaStatus/);
    expect(internalNotes(rows, "zh-hans")).toMatchObject({ conditionNotes: "轻微划痕", includedItems: "Headcover" });
    expect(internalNotes([{ locale: "original", conditionNotes: "已核对" }, ...rows], "en").conditionNotes).toBe("已核对");
    for (const locale of ["conditionNotes", "coaStatus"]) expect(textFieldsForCategory("putters")).not.toContain(locale);
  });

  it("tells a real certificate or serial entry from a way of writing none", () => {
    for (const value of ["A-074922", "Included — A-074011", "0", "Wu-12"]) expect(isOnRecord(value)).toBe(true);
    for (const value of ["", "  ", null, undefined, "无", "無", "wu", "None", "N/A", "-", "没有。"]) expect(isOnRecord(value)).toBe(false);
  });

  it("only accepts known languages and fields for translation", () => {
    const request = { locale: "th", context: { brand: "A", model: "B", category: "putters" }, fields: { title: "推杆" } };
    expect(translateRequestSchema.safeParse(request).success).toBe(true);
    expect(translateRequestSchema.safeParse({ ...request, locale: "fr" }).success).toBe(false);
    expect(translateRequestSchema.safeParse({ ...request, fields: { serialNumber: "1" } }).success).toBe(false);
    expect(translateRequestSchema.safeParse({ ...request, fields: {} }).success).toBe(false);
  });
});
