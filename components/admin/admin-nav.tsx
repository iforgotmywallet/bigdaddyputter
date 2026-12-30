import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { AdminNavLinks } from "@/components/admin/admin-nav-links";
import { adminEnvironmentLabel } from "@/lib/admin-i18n";
import { getAdminLanguage } from "@/lib/admin-language";

export async function AdminNav() {
  const { locale, messages } = await getAdminLanguage();
  const m = messages.nav;
  return <aside className="admin-nav"><div><Link className="admin-logo" href="/admin">{messages.common.ownerMark}</Link><span className="admin-environment">{adminEnvironmentLabel(locale, process.env.NODE_ENV)} / {locale}</span></div><AdminNavLinks links={[["/admin", m.overview], ["/admin/putters", m.putters], ["/admin/categories", m.categories], ["/admin/inquiries", m.inquiries], ["/admin/testimonials", m.testimonials], ["/admin/settings", m.settings]]} /><form action={logoutAction}><button type="submit">{m.signOut} ↗</button></form></aside>;
}
