import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShowcasePieces } from "@/components/collection/showcase-pieces";
import { CollectorSeal } from "@/components/ui/collector-seal";
import { getShowcasePutters } from "@/db/queries/putters";
import { getMessages, languageAlternates, requireLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = requireLocale((await params).locale);
  const m = getMessages(locale);
  return { title: m.showcase.title, description: m.showcase.intro, alternates: { canonical: `/${locale}/showcase`, languages: languageAlternates("/showcase") } };
}

export default async function Showcase({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale);
  const m = getMessages(locale);
  const putters = await getShowcasePutters();
  return <div className="showcase-page">
    <header className="showcase-hero">
      <Image src="/hong-kong/from-the-peak.jpg" alt="" width={2400} height={1510} sizes="100vw" priority />
      <div className="shell"><CollectorSeal /><p className="eyebrow">{m.showcase.eyebrow}</p><h1>{m.showcase.title}</h1><p>{m.showcase.intro}</p></div>
    </header>
    <div className="shell">
      {putters.length ? <ShowcasePieces putters={putters} locale={locale} priority /> : <div className="empty-view"><p>{m.showcase.empty}</p><Link className="button button-outline" href={`/${locale}/collection`}>{m.common.explore}</Link></div>}
    </div>
  </div>;
}
