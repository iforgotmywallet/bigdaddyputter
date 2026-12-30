import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/collection/product-grid";
import { ShowcasePieces } from "@/components/collection/showcase-pieces";
import { CollectorSeal } from "@/components/ui/collector-seal";
import { CategoryGrid } from "@/components/collection/category-grid";
import { getCatalogCategories } from "@/db/queries/categories";
import { getPublishedPutters } from "@/db/queries/putters";
import { getSiteSettings } from "@/db/queries/settings";
import { siteCopy } from "@/lib/i18n/catalogue";
import { getMessages, requireLocale, languageAlternates } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = requireLocale((await params).locale);
  const copy = siteCopy(await getSiteSettings(), locale);
  return { title: copy.heroTitle, description: copy.heroSubtitle, alternates: { canonical: `/${locale}`, languages: languageAlternates() } };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale);
  const m = getMessages(locale);
  const [all, settings, categories] = await Promise.all([getPublishedPutters({ sort: "newest" }), getSiteSettings(), getCatalogCategories()]);
  const copy = siteCopy(settings, locale);
  const collection = all.filter((putter) => putter.status !== "display_only");
  const featured = collection.filter((putter) => putter.isFeatured).slice(0, 4);
  const newArrivals = all.filter((putter) => putter.isNewArrival).slice(0, 4);
  const showcase = all.filter((putter) => putter.status === "display_only").slice(0, 2);
  const websiteJsonLd = { "@context": "https://schema.org", "@type": "WebSite", name: settings.brandName, url: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/${locale}`, inLanguage: locale };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c") }} />
      <section className="hero">
        <Image src={settings.heroImageSrc} alt="" width={2400} height={1500} sizes="100vw" priority />
        <div className="shell hero-content">
          <div className="hero-copy"><CollectorSeal /><p className="eyebrow">{m.home.eyebrow}</p><h1>{copy.heroTitle}</h1><p>{copy.heroSubtitle}</p><div className="hero-actions"><Link className="button button-light" href={`/${locale}/collection`}>{m.common.explore}</Link><Link className="button button-outline" href={`/${locale}/contact`}>{m.common.contactCollector}</Link></div></div>
          <div className="hero-index"><span>{m.ui.catalogueLabel}</span><b>{String(all.length).padStart(2, "0")}</b><span>{m.ui.publishedPutters}</span></div>
        </div>
      </section>
      <section className="home-section shell home-category-section"><div className="section-heading"><h2>{m.collection.categoriesTitle}</h2><p>{m.collection.categoriesIntro}</p></div><CategoryGrid categories={categories} items={collection} locale={locale} countLabel={m.collection.categoryCount} browseLabel={m.collection.browseCategory} /></section>
      <section className="home-section shell"><div className="section-heading"><h2>{m.home.featured}</h2><p>{m.home.featuredIntro}</p></div><ProductGrid putters={featured} locale={locale} priorityCount={4} /></section>
      {showcase.length ? <section className="showcase-band"><div className="shell"><div className="section-heading"><div><p className="eyebrow">{m.showcase.eyebrow}</p><h2>{m.showcase.title}</h2></div><Link className="text-link" href={`/${locale}/showcase`}>{m.common.viewAll}</Link></div><p className="showcase-intro">{m.showcase.intro}</p><ShowcasePieces putters={showcase} locale={locale} headingLevel="h3" /></div></section> : null}
      <section className="owner-note"><div className="owner-image"><Image src={settings.ownerImageSrc} alt={m.ui.ownerImageAlt} width={1400} height={1750} sizes="(max-width: 800px) 100vw, 52vw" /></div><div className="owner-copy"><p className="eyebrow">{m.home.ownerEyebrow}</p><h2>{m.home.ownerTitle}</h2><p>{m.home.ownerText}</p><p className="owner-signature">{m.ui.ownerSignature}</p></div></section>
      {newArrivals.length ? <section className="home-section shell"><div className="section-heading"><h2>{m.nav.newArrivals}</h2><Link className="text-link" href={`/${locale}/new-arrivals`}>{m.common.viewAll} ↗</Link></div><ProductGrid putters={newArrivals} locale={locale} /></section> : null}
      <section className="principles"><div className="shell"><div className="principles-intro"><p className="eyebrow">{m.home.principlesEyebrow}</p><h2>{m.home.principlesTitle}</h2></div><div className="principles-list">{m.home.principles.map((principle) => <article className="principle" key={principle.title}><h3>{principle.title}</h3><p>{principle.text}</p></article>)}</div></div></section>
      <section className="final-cta shell"><p className="eyebrow">{m.home.contactEyebrow}</p><h2>{m.home.contactTitle}</h2><p>{m.home.contactText}</p><Link className="button button-dark" href={`/${locale}/contact`}>{m.common.contactCollector} <span>↗</span></Link></section>
    </>
  );
}
