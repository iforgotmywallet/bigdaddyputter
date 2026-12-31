import Link from "next/link";
import { ProductGrid } from "@/components/collection/product-grid";
import { RefineBar } from "@/components/collection/refine-bar";
import { filterPublishedPutters, getCollectionFacets } from "@/db/queries/putters";
import { PAGE_SIZE } from "@/lib/constants";
import { itemCount } from "@/lib/formatting";
import { getMessages } from "@/lib/i18n";
import { collectionStatuses, type CollectionFilters, type Locale, type Putter } from "@/lib/types";

/** Search, filters and results for the whole collection or one category. */
export async function CollectionBrowser({ locale, items, filters, path }: { locale: Locale; items: Putter[]; filters: CollectionFilters; path: string }) {
  const m = getMessages(locale);
  const { brands } = await getCollectionFacets(items);
  const putters = filterPublishedPutters(items, filters, locale);
  const pages = Math.max(1, Math.ceil(putters.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);
  const visible = putters.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const all = { value: "", label: m.common.all };
  const selects = [
    { name: "status", label: m.collection.availability, value: filters.status ?? "", options: [all, ...collectionStatuses.map((status) => ({ value: status, label: m.status[status] }))] },
    // A single brand leaves nothing to choose between.
    ...(brands.length > 1 ? [{ name: "brand", label: m.collection.brand, value: filters.brand ?? "", options: [all, ...brands.map((brand) => ({ value: brand, label: brand }))] }] : []),
    { name: "sort", label: m.collection.sort, value: filters.sort, options: Object.entries(m.collection.sortOptions).map(([value, label]) => ({ value, label })) },
  ];
  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    if (filters.search) query.set("q", filters.search);
    if (filters.status) query.set("status", filters.status);
    if (filters.brand) query.set("brand", filters.brand);
    if (filters.sort !== "featured") query.set("sort", filters.sort);
    if (target > 1) query.set("page", String(target));
    return query.size ? `${path}?${query}` : path;
  };
  const count = itemCount(putters.length, m.collection.results, locale);

  return <>
    <RefineBar search={filters.search ?? ""} selects={selects} resultText={pages > 1 ? `${count} · ${m.common.page} ${page} ${m.common.of} ${pages}` : count} labels={{ search: m.common.search, placeholder: m.collection.searchByName, clear: m.common.clear }} />
    <section>
      {visible.length ? <ProductGrid putters={visible} locale={locale} priorityCount={4} /> : <div className="empty-view"><p>{m.collection.noResults}</p></div>}
      {pages > 1 ? <nav className="pagination" aria-label={m.ui.pagination}>{page > 1 ? <Link href={pageHref(page - 1)}>← {m.common.previous}</Link> : <span />}{page < pages ? <Link href={pageHref(page + 1)}>{m.common.next} →</Link> : <span />}</nav> : null}
    </section>
  </>;
}
