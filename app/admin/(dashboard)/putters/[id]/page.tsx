import { notFound } from "next/navigation";
import { PutterForm } from "@/components/admin/putter-form";
import { getAdminPutterEditor } from "@/db/queries/admin";
import { getCatalogCategories, getDefaultCatalogCategory } from "@/db/queries/categories";
import { listingTitle } from "@/lib/listing-content";
import { getAdminLanguage } from "@/lib/admin-language";

export default async function EditPutterPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, { saved }, { locale, messages }] = await Promise.all([params, searchParams, getAdminLanguage()]);
  const [record, categories, defaultCategory] = await Promise.all([getAdminPutterEditor(id, locale), getCatalogCategories(), getDefaultCatalogCategory()]);
  if (!record) notFound();
  const isPublic = record.isPublished && record.status !== "private";

  // Each save starts the editor again from what was stored.
  return <PutterForm
    key={`${id}-${new Date(record.updatedAt).getTime()}`} data={record} labels={messages.putterEditor} locale={locale} statusLabels={messages.statuses} categories={categories} defaultCategoryId={defaultCategory.id}
    title={listingTitle(record, record.content)} stateLabel={record.isPublished ? messages.common.published : messages.common.draft} backLabel={messages.putters.title}
    publicHref={isPublic ? `/${locale}/collection/${record.slug}` : undefined} saved={saved === "1"}
  />;
}
