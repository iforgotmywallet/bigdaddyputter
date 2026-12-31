import type { Metadata } from "next";
import { CategoryGrid } from "@/components/collection/category-grid";
import { CollectionBrowser } from "@/components/collection/collection-browser";
import { getCatalogCategories } from "@/db/queries/categories";
import { getCollectionPutters } from "@/db/queries/putters";
import { getMessages, requireLocale } from "@/lib/i18n";
import { parseCollectionFilters } from "@/lib/validation/collection";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const m = getMessages(requireLocale((await params).locale));
  return { title: m.collection.title, description: m.collection.intro };
}

export default async function CollectionPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const locale = requireLocale((await params).locale);
  const filters = parseCollectionFilters(await searchParams);
  const m = getMessages(locale);
  const [items, categories] = await Promise.all([getCollectionPutters(), getCatalogCategories()]);
  return <>
    <header className="page-hero"><div className="shell page-hero-grid"><div><p className="eyebrow">{m.collection.eyebrow}</p><h1>{m.collection.title}</h1></div><p className="page-hero-copy">{m.collection.intro}</p></div></header>
    <section className="category-index shell"><div className="section-heading"><h2>{m.collection.categoriesTitle}</h2></div><CategoryGrid categories={categories} items={items} locale={locale} countLabel={m.collection.categoryCount} browseLabel={m.collection.browseCategory} /></section>
    <div className="shell collection-layout">
      <div className="section-heading"><h2>{m.collection.allItems}</h2></div>
      <CollectionBrowser locale={locale} items={items} filters={filters} path={`/${locale}/collection`} />
    </div>
  </>;
}
