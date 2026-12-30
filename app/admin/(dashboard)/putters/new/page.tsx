import { notFound } from "next/navigation";
import { PutterForm } from "@/components/admin/putter-form";
import { getAdminPutterEditor, getAdminPutters } from "@/db/queries/admin";
import { getCatalogCategories, getDefaultCatalogCategory } from "@/db/queries/categories";
import { formatAdminMessage } from "@/lib/admin-i18n";
import { listingTitle } from "@/lib/listing-content";
import { getAdminLanguage } from "@/lib/admin-language";

export default async function NewPutterPage({ searchParams }: { searchParams: Promise<{ from?: string | string[] }> }) {
  const { from } = await searchParams;
  const { locale, messages } = await getAdminLanguage();
  const [source, categories, defaultCategory, listings] = await Promise.all([
    typeof from === "string" ? getAdminPutterEditor(from, locale) : undefined,
    getCatalogCategories(), getDefaultCatalogCategory(), getAdminPutters(locale),
  ]);
  if (from && !source) notFound();
  const labels = messages.putterEditor;
  // A copy only fills in the form. Nothing is stored until the owner saves it.
  const copy = source ? {
    ...source, id: undefined, status: "private", isPublished: false, isFeatured: false, isNewArrival: false, slug: undefined,
  } : undefined;

  return <PutterForm
    key={source?.id ?? "new"} data={copy} labels={labels} locale={locale} statusLabels={messages.statuses} categories={categories} defaultCategoryId={defaultCategory.id}
    title={source ? labels.toolbar.copyTitle : labels.newTitle} stateLabel={labels.toolbar.unsaved} backLabel={messages.putters.title}
    notice={source ? formatAdminMessage(labels.toolbar.copyNotice, { name: listingTitle(source, source.content) }) : undefined}
    importSources={source ? [] : listings.map(({ id, title }) => ({ id, label: title }))}
  />;
}
