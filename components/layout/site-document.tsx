"use client";

import { useParams } from "next/navigation";
import { feedback } from "@/lib/i18n/feedback";
import { isLocale } from "@/lib/locale-selection";

// The shared root layout sits above [locale]. Read the matched route here so
// the document language is correct on initial render and on client navigation.
export function SiteDocument({ children }: { children: React.ReactNode }) {
  const { locale } = useParams<{ locale?: string }>();
  const language = isLocale(locale) ? locale : undefined;
  return <html lang={language ? Intl.getCanonicalLocales(language)[0] : "zh-Hant"}>
    <body>
      <a className="skip-link" href="#main">{feedback[language ?? "en"].skip}</a>
      {children}
    </body>
  </html>;
}
