import Link from "next/link";
import { AdminItemTable } from "@/components/admin/item-table";
import { RefineBar } from "@/components/collection/refine-bar";
import { getAdminPutters } from "@/db/queries/admin";
import { getCatalogCategories } from "@/db/queries/categories";
import { formatAdminMessage } from "@/lib/admin-i18n";
import { getAdminLanguage } from "@/lib/admin-language";

type Query = Record<"q" | "status" | "visibility" | "category", string | string[] | undefined>;

export default async function AdminPuttersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const [{ locale, messages }, query] = await Promise.all([getAdminLanguage(), searchParams]);
  const [records, categories] = await Promise.all([getAdminPutters(locale), getCatalogCategories({ includeInactive: true })]);
  const m = messages.putters;
  const value = (name: keyof Query) => typeof query[name] === "string" ? query[name] : "";
  const all = { value: "", label: m.all };
  const selects = [
    { name: "status", label: m.status, value: value("status"), options: [all, ...Object.entries(messages.statuses).map(([status, label]) => ({ value: status, label }))] },
    { name: "visibility", label: m.visibility, value: value("visibility"), options: [all, { value: "published", label: messages.common.published }, { value: "draft", label: messages.common.draft }] },
    { name: "category", label: m.category, value: value("category"), options: [all, ...categories.map((category) => ({ value: category.id, label: category.name[locale] }))] },
  ];
  const words = value("q").toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const items = records.filter((item) => {
    const visibility = item.isPublished && item.status !== "private" ? "published" : "draft";
    const text = `${item.title} ${item.brand} ${item.model}`.toLocaleLowerCase();
    return words.every((word) => text.includes(word))
      && (!value("status") || item.status === value("status"))
      && (!value("visibility") || visibility === value("visibility"))
      && (!value("category") || item.catalogCategoryId === value("category"));
  });

  return <>
    <header className="admin-page-header"><h1>{m.title}</h1><Link className="admin-primary" href="/admin/putters/new">{m.newPutter}</Link></header>
    {records.length ? <>
      {/* Links from the overview arrive with filters set, so start the controls again when they change. */}
      <RefineBar key={selects.map((select) => select.value).join()} search={value("q")} selects={selects} resultText={formatAdminMessage(m.count, { count: items.length })} labels={{ search: m.search, placeholder: m.searchPlaceholder, clear: m.clear }} />
      {items.length ? <AdminItemTable items={items} categories={categories} locale={locale} /> : <p className="admin-empty-state">{m.noMatch}</p>}
    </> : <p className="admin-empty-state">{m.empty}</p>}
  </>;
}
