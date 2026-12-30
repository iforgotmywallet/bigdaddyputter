"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import type { LanguageSummary, LanguageTab, TranslationProblem } from "@/components/admin/use-listing-translation";
import { formatAdminMessage, type AdminPutterEditorMessages } from "@/lib/admin-i18n";
import { languageNames } from "@/lib/locale-selection";
import { locales, type Locale } from "@/lib/types";

const shortNames: Record<Locale, string> = { "zh-hant": "繁", "zh-hans": "简", en: "EN", vi: "VI", th: "TH", ms: "MS", id: "ID" };

interface EditorToolbarProps {
  title: string;
  state: string;
  backLabel: string;
  saved: boolean;
  /** Only for listings that already exist. */
  record?: { id: string; publicHref?: string };
  tab: LanguageTab;
  languages: Record<Locale, LanguageSummary>;
  problem: TranslationProblem | null;
  isTranslating: boolean;
  hasText: boolean;
  labels: AdminPutterEditorMessages;
  onSelect: (tab: LanguageTab) => void;
  onTranslate: () => void;
  onStop: () => void;
  onDelete: () => void;
  children: ReactNode;
}

export function EditorToolbar({ title, state, backLabel, saved, record, tab, languages, problem, isTranslating, hasText, labels: editor, onSelect, onTranslate, onStop, onDelete, children }: EditorToolbarProps) {
  const labels = editor.languages;
  const menu = useRef<HTMLDetailsElement>(null);
  const closeMenu = () => { if (menu.current) menu.current.open = false; };
  const stateOf = (locale: Locale) => {
    const language = languages[locale];
    if (language.running) return "running";
    if (language.failed) return "failed";
    if (!hasText) return "empty";
    if (!language.pending.length) return "ready";
    return language.translated ? "outdated" : "missing";
  };
  const unfinished = locales.filter((locale) => languages[locale].pending.length);
  const working = locales.filter((locale) => languages[locale].running);
  const message = isTranslating ? formatAdminMessage(labels.translating, { names: working.map((locale) => languageNames[locale]).join(", ") })
    : problem ? labels.problems[problem]
      : !hasText ? labels.start
        : unfinished.length ? formatAdminMessage(labels.unfinished, { count: unfinished.length })
          : labels.ready;

  return <div className="admin-editor-bar">
    <div className="admin-editor-record">
      <Link className="admin-editor-back" href="/admin/putters"><span aria-hidden="true">←</span> <span>{backLabel}</span></Link>
      <h1>{title}</h1>
      <span className="admin-editor-state" role="status">{saved ? editor.toolbar.saved : state}</span>
      {children}
      {record ? <details
        className="admin-editor-menu" ref={menu}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) closeMenu(); }}
        onKeyDown={(event) => { if (event.key === "Escape") { closeMenu(); event.currentTarget.querySelector("summary")?.focus(); } }}
      >
        <summary aria-label={editor.toolbar.more} title={editor.toolbar.more}>⋯</summary>
        <div>
          {record.publicHref ? <Link href={record.publicHref} target="_blank" onClick={closeMenu}>{editor.preview} ↗</Link> : null}
          <Link href={`/admin/putters/new?from=${record.id}`} onClick={closeMenu}>{editor.actions.duplicateShort}</Link>
          <button className="is-danger" type="button" onClick={() => { closeMenu(); onDelete(); }}>{editor.actions.deleteTitle}</button>
        </div>
      </details> : null}
    </div>
    <div className="admin-editor-languages">
      <div className="admin-language-tabs" role="group" aria-label={labels.tabs}>
        <button type="button" aria-pressed={tab === "original"} onClick={() => onSelect("original")}>{labels.original}</button>
        {locales.map((locale) => {
          const status = stateOf(locale);
          const name = `${languageNames[locale]} (${labels.states[status]})`;
          return <button key={locale} type="button" data-state={status} aria-pressed={tab === locale} aria-label={name} title={name} onClick={() => onSelect(locale)}>
            <span className="is-long" lang={locale}>{languageNames[locale]}</span><span className="is-short">{shortNames[locale]}</span><i aria-hidden="true" />
          </button>;
        })}
      </div>
      <p role="status" className={problem && !isTranslating ? "is-error" : undefined}>{message}</p>
      {isTranslating
        ? <button className="admin-secondary" type="button" onClick={onStop}>{labels.stop}</button>
        : <button className="admin-secondary" type="button" onClick={onTranslate} disabled={!unfinished.length}>{unfinished.length || !hasText ? labels.translate : labels.translated}</button>}
    </div>
  </div>;
}
