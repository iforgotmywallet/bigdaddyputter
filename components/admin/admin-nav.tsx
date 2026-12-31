import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { AdminNavLinks } from "@/components/admin/admin-nav-links";
import { hasDatabase } from "@/db/client";
import { countNewInquiries } from "@/db/queries/inquiries";
import { adminEnvironmentLabel } from "@/lib/admin-i18n";
import { getAdminLanguage } from "@/lib/admin-language";

export async function AdminNav() {
  const [{ locale, messages }, newInquiries] = await Promise.all([getAdminLanguage(), hasDatabase() ? countNewInquiries() : 0]);
  const m = messages.nav;
  return <aside className="admin-nav">
    <div>
      <Link className="admin-logo" href="/admin">{messages.common.ownerMark}</Link>
      {process.env.NODE_ENV === "production" ? null : <span className="admin-environment">{adminEnvironmentLabel(locale, process.env.NODE_ENV)}</span>}
    </div>
    <AdminNavLinks links={[
      { href: "/admin", label: m.overview, icon: "overview" },
      { href: "/admin/putters", label: m.putters, icon: "items" },
      { href: "/admin/categories", label: m.categories, icon: "categories" },
      { href: "/admin/inquiries", label: m.inquiries, icon: "inquiries", count: newInquiries, countLabel: messages.dashboard.inquiries },
      { href: "/admin/testimonials", label: m.testimonials, icon: "testimonials" },
      { href: "/admin/settings", label: m.settings, icon: "settings" },
    ]} />
    <div className="admin-nav-foot">
      <Link href={`/${locale}`} target="_blank">{m.viewSite} ↗</Link>
      <form action={logoutAction}><button type="submit">{m.signOut}</button></form>
    </div>
  </aside>;
}
