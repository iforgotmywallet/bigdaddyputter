import Link from "next/link";
import { AdminItemTable } from "@/components/admin/item-table";
import { hasDatabase } from "@/db/client";
import { getAdminPutters } from "@/db/queries/admin";
import { getCatalogCategories } from "@/db/queries/categories";
import { countNewInquiries } from "@/db/queries/inquiries";
import { getAdminLanguage } from "@/lib/admin-language";

export default async function AdminDashboard() {
  const { locale, messages } = await getAdminLanguage();
  const [items, categories, inquiries] = await Promise.all([getAdminPutters(locale), getCatalogCategories({ includeInactive: true }), hasDatabase() ? countNewInquiries() : 0]);
  const m = messages.dashboard;
  const visible = items.filter((item) => item.isPublished && item.status !== "private");
  const withStatus = (status: string) => visible.filter((item) => item.status === status).length;
  const metrics = [
    { label: m.inquiries, value: inquiries, href: "/admin/inquiries?status=new", attention: inquiries > 0 },
    { label: m.published, value: visible.length, href: "/admin/putters?visibility=published" },
    { label: m.available, value: withStatus("available"), href: "/admin/putters?visibility=published&status=available" },
    { label: m.reserved, value: withStatus("reserved"), href: "/admin/putters?visibility=published&status=reserved" },
    { label: m.sold, value: withStatus("sold"), href: "/admin/putters?visibility=published&status=sold" },
    { label: m.private, value: items.length - visible.length, href: "/admin/putters?visibility=draft" },
  ];

  return <>
    <header className="admin-page-header"><h1>{m.title}</h1><Link className="admin-primary" href="/admin/putters/new">{m.newPutter}</Link></header>
    <div className="admin-metrics">{metrics.map(({ label, value, href, attention }) => <Link key={label} href={href} className={attention ? "needs-attention" : undefined}><span>{label}</span><strong>{value}</strong></Link>)}</div>
    <section className="admin-section">
      <div className="admin-section-title"><h2>{m.recent}</h2><Link href="/admin/putters">{m.viewCatalogue} →</Link></div>
      {items.length ? <AdminItemTable items={items.slice(0, 6)} categories={categories} locale={locale} /> : <p className="admin-empty-state">{m.empty}</p>}
    </section>
  </>;
}
