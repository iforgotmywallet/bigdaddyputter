"use client";

import { useEffect, useRef, useState } from "react";
import {
  copyFields, fieldState, fingerprint, generatedTitle, normalizeText, textFieldsForCategory,
  type ListingContent, type ListingText, type ListingTranslations, type TextField,
} from "@/lib/listing-content";
import { locales, type Locale } from "@/lib/types";

export type LanguageTab = "original" | Locale;
export type TranslationProblem = "not_configured" | "busy" | "unauthorized" | "failed";
export interface LanguageSummary { pending: TextField[]; translated: number; running: boolean; failed: boolean }

const problems: TranslationProblem[] = ["not_configured", "busy", "unauthorized", "failed"];

export function useListingTranslation(initial: ListingContent | undefined, brand: string, categorySlug: string) {
  const [original, setOriginal] = useState<ListingText>(initial?.original ?? {});
  const [translations, setTranslations] = useState<ListingTranslations>(initial?.translations ?? {});
  const [tab, setTab] = useState<LanguageTab>("original");
  const [running, setRunning] = useState<Locale[]>([]);
  const [failed, setFailed] = useState<Locale[]>([]);
  const [problem, setProblem] = useState<TranslationProblem | null>(null);
  const requests = useRef<AbortController | null>(null);
  useEffect(() => () => requests.current?.abort(), []);

  // A blank title is saved as maker and model, so that is what gets translated.
  const hasIdentity = Boolean(brand.trim() && normalizeText(original.model));
  const source: ListingText = { ...original, title: normalizeText(original.title) || (hasIdentity ? generatedTitle(brand, original.model ?? "") : "") };
  const fields = textFieldsForCategory(categorySlug);
  const languages = Object.fromEntries(locales.map((locale) => {
    const states = fields.map((field) => [field, fieldState(source[field], translations[locale], field)] as const);
    return [locale, {
      // Only fields with original text can be translated.
      pending: states.filter(([field, state]) => normalizeText(source[field]) && (state === "missing" || state === "outdated")).map(([field]) => field),
      translated: states.filter(([, state]) => state === "current").length,
      running: running.includes(locale),
      failed: failed.includes(locale),
    }];
  })) as Record<Locale, LanguageSummary>;

  function edit(field: TextField, value: string) {
    if (tab === "original") return setOriginal((current) => ({ ...current, [field]: value }));
    // A translation the owner typed or corrected counts as checked against the current original.
    const basis = normalizeText(source[field]) ? fingerprint(source[field]!) : undefined;
    setTranslations((current) => {
      const translation = current[tab] ?? { text: {}, fingerprints: {} };
      const fingerprints = { ...translation.fingerprints };
      if (basis) fingerprints[field] = basis; else delete fingerprints[field];
      return { ...current, [tab]: { text: { ...translation.text, [field]: value }, fingerprints } };
    });
  }

  async function translate() {
    const jobs = locales.filter((locale) => languages[locale].pending.length);
    if (!jobs.length || running.length) return;
    const controller = new AbortController();
    requests.current = controller;
    setProblem(null);
    setFailed([]);
    setRunning(jobs);
    if (tab === "original") setTab(jobs[0]);

    await Promise.all(jobs.map(async (locale) => {
      const requested = Object.fromEntries(languages[locale].pending.map((field) => [field, normalizeText(source[field])])) as ListingText;
      const before = translations[locale]?.text ?? {};
      try {
        const response = await fetch("/api/admin/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale, context: { brand: brand.trim(), model: normalizeText(original.model), category: categorySlug }, fields: requested }),
          signal: controller.signal,
        });
        const result = await response.json() as { text?: ListingText; error?: string };
        if (!response.ok || !result.text) throw new Error(result.error);
        setTranslations((current) => {
          const text = { ...current[locale]?.text };
          const fingerprints = { ...current[locale]?.fingerprints };
          for (const field of Object.keys(requested) as TextField[]) {
            // Keep anything the owner typed here while the request was running.
            if ((text[field] ?? "") !== (before[field] ?? "")) continue;
            text[field] = result.text![field];
            fingerprints[field] = fingerprint(requested[field]!);
          }
          return { ...current, [locale]: { text, fingerprints } };
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        setFailed((current) => [...current, locale]);
        setProblem(problems.find((code) => error instanceof Error && error.message === code) ?? "failed");
      } finally {
        if (requests.current === controller) setRunning((current) => current.filter((item) => item !== locale));
      }
    }));
  }

  function stop() {
    requests.current?.abort();
    requests.current = null;
    setRunning([]);
  }

  function replace(content: ListingContent) {
    stop();
    setOriginal(content.original);
    setTranslations(content.translations);
    setTab("original");
    setFailed([]);
    setProblem(null);
  }

  return {
    tab, setTab, original, source, translations, languages, problem, edit, translate, stop, replace,
    isTranslating: running.length > 0,
    hasSpecifications: fields.some((field) => !(copyFields as string[]).includes(field) && field !== "model" && normalizeText(original[field])),
  };
}
