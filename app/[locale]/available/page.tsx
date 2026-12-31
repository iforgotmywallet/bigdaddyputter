import type { Metadata } from "next";
import { RefineBar } from "@/components/collection/refine-bar";
import { SubsetPage } from "@/components/collection/subset-page";
import { getCatalogCategories } from "@/db/queries/categories";
import { filterPublishedPutters, getPublishedPutters } from "@/db/queries/putters";
import { itemCount, statusOrder } from "@/lib/formatting";
import { getMessages, requireLocale } from "@/lib/i18n";
import { categoryCopy } from "@/lib/i18n/catalogue";
import { parseCollectionFilters } from "@/lib/validation/collection";

const sorts = ["featured", "newest", "price", "price_desc", "model"] as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const m = getMessages(requireLocale((await params).locale));
  return { title: m.nav.available, description: m.home.contactText };
}

export default async function Available({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const locale = requireLocale((await params).locale);
  const { search, category, sort } = parseCollectionFilters(await searchParams);
  const m = getMessages(locale);
  const [published, allCategories] = await Promise.all([getPublishedPutters(), getCatalogCategories()]);
  const items = published.filter((item) => item.status === "available" || item.status === "reserved");
  const categories = allCategories.filter(({ slug }) => items.some((item) => item.catalogCategory?.slug === slug));
  const filters = {
    search, page: 1,
    category: categories.some(({ slug }) => slug === category) ? category : undefined,
    sort: sorts.find((value) => value === sort) ?? "featured",
  };
  const putters = filterPublishedPutters(items, filters, locale);
  if (filters.sort === "featured") putters.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
  return <SubsetPage locale={locale} eyebrow={m.ui.availableEyebrow} title={m.nav.available} intro={m.home.contactText} putters={putters} empty={m.collection.noResults}>
    {items.length ? <RefineBar
      search={search ?? ""} resultText={itemCount(putters.length, m.collection.results, locale)}
      labels={{ search: m.common.search, placeholder: m.collection.searchByName, clear: m.common.clear }}
      selects={[
        { name: "category", label: m.collection.category, value: filters.category ?? "", options: [{ value: "", label: m.common.all }, ...categories.map((item) => ({ value: item.slug, label: categoryCopy(item, locale).name }))] },
        { name: "sort", label: m.collection.sort, value: filters.sort, options: sorts.map((value) => ({ value, label: m.collection.sortOptions[value] })) },
      ]}
    /> : null}
  </SubsetPage>;
}
