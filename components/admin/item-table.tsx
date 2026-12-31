import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import { adminDateLocale, adminStatusLabel, getAdminMessages } from "@/lib/admin-i18n";
import { stillSource } from "@/lib/images/paths";
import type { AdminLocale, CatalogCategory, PutterStatus } from "@/lib/types";

export interface AdminItem { id: string; brand: string; title: string; cover: string | null; catalogCategoryId: string | null; status: string; isPublished: boolean; updatedAt: Date }

export function AdminItemTable({ items, categories, locale }: { items: AdminItem[]; categories: CatalogCategory[]; locale: AdminLocale }) {
  const messages = getAdminMessages(locale);
  const m = messages.putters;
  const copy = messages.putterEditor.actions.duplicateShort;
  return <div className="admin-table admin-item-table">
    <div className="admin-table-head" aria-hidden="true"><span>{m.item}</span><span>{m.status}</span><span>{m.visibility}</span><span>{m.updated}</span></div>
    {items.map((item) => {
      const category = categories.find(({ id }) => id === item.catalogCategoryId)?.name[locale];
      const visible = item.isPublished && item.status !== "private";
      return <div className="admin-table-item" key={item.id}>
        <Link className="admin-table-row" href={`/admin/putters/${item.id}`}>
          <span className="admin-item-photo">{item.cover ? <Image src={stillSource(item.cover)} alt="" width={128} height={96} sizes="64px" /> : null}</span>
          <span className="admin-item-name"><strong>{item.title}</strong><small>{[item.brand, category].filter(Boolean).join(" · ")}</small></span>
          <StatusBadge status={item.status as PutterStatus} label={adminStatusLabel(locale, item.status)} />
          <span className={`admin-visibility${visible ? " is-visible" : ""}`}>{visible ? messages.common.published : messages.common.draft}</span>
          <time dateTime={item.updatedAt.toISOString()}>{item.updatedAt.toLocaleDateString(adminDateLocale(locale), { timeZone: "Asia/Hong_Kong" })}</time>
        </Link>
        <Link className="admin-row-action" href={`/admin/putters/new?from=${item.id}`} aria-label={`${copy}: ${item.title}`}>{copy}</Link>
      </div>;
    })}
  </div>;
}
