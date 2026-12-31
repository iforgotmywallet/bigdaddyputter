"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { feedback } from "@/lib/i18n/feedback";
import { parseLocalePreference } from "@/lib/locale-selection";

export default function LocalizedNotFound() {
  const locale = parseLocalePreference(useParams<{ locale: string }>().locale, "en");
  return <section className="content-hero not-found shell">
    <p className="eyebrow">404</p>
    <h1>{feedback[locale].notFound}</h1>
    <p><Link className="button button-dark" href={`/${locale}/collection`}>{feedback[locale].back}</Link></p>
  </section>;
}
