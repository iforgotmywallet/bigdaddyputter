import type { Locale, PriceMode, PutterStatus } from "@/lib/types";

export const localeMap: Record<Locale, string> = {
  "zh-hant": "zh-HK", "zh-hans": "zh-CN", en: "en-HK",
  vi: "vi-VN", th: "th-TH-u-ca-gregory", ms: "ms-MY", id: "id-ID",
};

const conditionLabels: Record<Locale, [string, string]> = {
  "zh-hant": ["優良", "甚佳"], "zh-hans": ["优良", "甚佳"], en: ["Excellent", "Very good"],
  vi: ["Xuất sắc", "Rất tốt"], th: ["ดีเยี่ยม", "ดีมาก"], ms: ["Cemerlang", "Sangat baik"], id: ["Istimewa", "Sangat baik"],
};

export function formatPrice(mode: PriceMode, cents: number | undefined, currency: string | undefined, locale: Locale) {
  if (mode === "hidden") return null;
  if (mode === "on_request") return "on_request";
  if (cents === undefined || !currency) return null;
  return new Intl.NumberFormat(localeMap[locale], { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);
}

export function getConditionLabel(score: number | undefined, locale: Locale) {
  if (!score) return "—";
  const descriptor = conditionLabels[locale][score >= 9 ? 0 : 1];
  return `${descriptor} · ${score.toLocaleString(localeMap[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 })}/10`;
}

/** Of the seven languages, only English changes the noun for a single item. */
export function itemCount(count: number, word: string, locale: Locale) {
  return `${count} ${locale === "en" && count === 1 ? word.replace(/s$/, "") : word}`;
}

export const statusOrder: Record<PutterStatus, number> = { available: 0, reserved: 1, display_only: 2, sold: 3, private: 4 };
