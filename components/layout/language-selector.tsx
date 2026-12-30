"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDismissableDetails } from "@/components/ui/use-dismissable-details";
import { isLocale, LANGUAGE_CHOICE_COOKIE, languageNames, viewInLanguage } from "@/lib/locale-selection";
import { locales, type Locale } from "@/lib/types";

function rememberChoice(locale: Locale) {
  document.cookie = `${LANGUAGE_CHOICE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function LanguageSelector({ locale, label, closeLabel }: { locale: Locale; label: string; closeLabel: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const menu = useRef<HTMLDetailsElement>(null);
  const [suggested, setSuggested] = useState<Locale | null>(null);
  useDismissableDetails(menu);

  // Shared links open in the sender's language. Offer the visitor's own until they choose one.
  useEffect(() => {
    if (document.cookie.includes(`${LANGUAGE_CHOICE_COOKIE}=`)) return;
    const controller = new AbortController();
    fetch("/api/visitor-language", { signal: controller.signal })
      .then((response) => response.json() as Promise<{ locale?: string }>)
      .then((visitor) => { if (isLocale(visitor.locale) && visitor.locale !== locale) setSuggested(visitor.locale); })
      .catch(() => undefined);
    return () => controller.abort();
  }, [locale]);

  function languageLink(target: Locale, text: string) {
    const href = `/${target}${pathname.slice(locale.length + 1)}`;
    return <Link key={target} href={href} prefetch={false} lang={target} hrefLang={target} aria-current={locale === target ? "true" : undefined}
      onClick={() => {
        rememberChoice(target);
        setSuggested(null);
        if (menu.current) menu.current.open = false;
      }}
      onNavigate={(event) => {
        const { search, hash } = window.location;
        if (!search && !hash) return;
        event.preventDefault();
        const query = new URLSearchParams(search);
        const next = query.get("next");
        if (next?.startsWith(`/${locale}/`)) query.set("next", `/${target}${next.slice(locale.length + 1)}`);
        router.push(href + (query.size ? "?" + query : "") + hash);
      }}>{text}</Link>;
  }

  return <>
    <details className="language-selector" ref={menu}>
      <summary aria-label={`${label}: ${languageNames[locale]}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" /></svg>
        <span>{languageNames[locale]}</span>
      </summary>
      <nav aria-label={label}>{locales.map((item) => languageLink(item, languageNames[item]))}</nav>
    </details>
    {suggested ? <aside className="language-suggestion" aria-label={label}>
      {languageLink(suggested, viewInLanguage[suggested])}
      <button type="button" aria-label={closeLabel} onClick={() => { rememberChoice(locale); setSuggested(null); }}>×</button>
    </aside> : null}
  </>;
}
