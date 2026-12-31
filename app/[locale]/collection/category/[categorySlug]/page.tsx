import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionBrowser } from "@/components/collection/collection-browser";
import { getCatalogCategories, getCatalogCategoryBySlug } from "@/db/queries/categories";
import { getCollectionPutters } from "@/db/queries/putters";
import { getMessages, requireLocale } from "@/lib/i18n";
import { categoryCopy } from "@/lib/i18n/catalogue";
import { parseCollectionFilters } from "@/lib/validation/collection";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; categorySlug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, categorySlug } = await params;
  const locale = requireLocale(rawLocale);
  const category = await getCatalogCategoryBySlug(categorySlug);
  if (!category) return {};
  const copy = categoryCopy(category, locale);
  return { title: copy.name, description: copy.description };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ locale: string; categorySlug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale: rawLocale, categorySlug } = await params;
  const locale = requireLocale(rawLocale);
  const filters = parseCollectionFilters(await searchParams);
  const [category, categories, allItems] = await Promise.all([getCatalogCategoryBySlug(categorySlug), getCatalogCategories(), getCollectionPutters()]);
  if (!category) notFound();
  const copy = categoryCopy(category, locale);
  const m = getMessages(locale);
  return <>
    <header className="page-hero category-hero"><div className="shell page-hero-grid"><div><p className="eyebrow">{m.collection.eyebrow}</p><h1>{copy.name}</h1></div><p className="page-hero-copy">{copy.description}</p></div></header>
    <nav className="category-switcher shell" aria-label={m.collection.categoriesTitle}><Link href={`/${locale}/collection`}>{m.common.all}</Link>{categories.map((item) => <Link key={item.id} href={`/${locale}/collection/category/${item.slug}`} aria-current={item.id === category.id ? "page" : undefined}>{categoryCopy(item, locale).name}</Link>)}</nav>
    <div className="shell collection-layout category-collection-layout">
      <h2 className="sr-only">{m.collection.allItems}</h2>
      <CollectionBrowser locale={locale} items={allItems.filter((item) => item.catalogCategory?.id === category.id)} filters={{ ...filters, category: undefined }} path={`/${locale}/collection/category/${category.slug}`} />
    </div>
  </>;
}
