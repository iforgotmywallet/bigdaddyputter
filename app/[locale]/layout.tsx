import { getMessages, requireLocale } from "@/lib/i18n";
import { siteCopy } from "@/lib/i18n/catalogue";
import { locales } from "@/lib/types";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { isCustomerAuthConfigured } from "@/lib/customer-session";
import { getSiteSettings } from "@/db/queries/settings";

export const revalidate = 300;

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale);
  const m = getMessages(locale);
  const settings = await getSiteSettings();
  const copy = siteCopy(settings, locale);
  return <>
    <Header locale={locale} logoText={settings.logoText} announcement={settings.announcementEnabled ? copy.announcement : undefined} labels={m.nav} utilityLabels={m.ui} adminSessionLabels={m.adminSession} customerAuthEnabled={isCustomerAuthConfigured()} />
    <main id="main">{children}</main>
    <Footer locale={locale} location={copy.location} brandName={settings.brandName} logoText={settings.logoText} note={m.footer.note} rights={m.footer.rights} admin={m.footer.admin} privacy={m.ui.privacy} navigation={m.ui.primaryNavigation} links={[["/collection", m.nav.collection], ["/new-arrivals", m.nav.newArrivals], ["/available", m.nav.available], ["/showcase", m.nav.showcase], ["/about", m.nav.about], ["/contact", m.nav.contact]]} />
  </>;
}
