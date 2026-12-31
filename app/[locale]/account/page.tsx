import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CustomerProfileForm } from "@/components/account/profile-form";
import { RemoveInterestButton } from "@/components/account/remove-interest-button";
import { SignOutButton } from "@/components/account/sign-out-button";
import { ProductCard } from "@/components/collection/product-card";
import { ProductGrid } from "@/components/collection/product-grid";
import { CollectorSeal } from "@/components/ui/collector-seal";
import { getCustomerInterestIds, getCustomerProfile } from "@/db/queries/customers";
import { getPublishedPutters } from "@/db/queries/putters";
import { BRAND_NAME } from "@/lib/constants";
import { getCustomerSession } from "@/lib/customer-session";
import { localeMap } from "@/lib/formatting";
import { getMessages, requireLocale } from "@/lib/i18n";
import { productCopy } from "@/lib/i18n/catalogue";
import { feedback } from "@/lib/i18n/feedback";
import { LANGUAGE_CHOICE_COOKIE } from "@/lib/locale-selection";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const m = getMessages(requireLocale((await params).locale));
  return { title: m.account.memberProfile, description: m.account.settingsIntro, robots: { index: false, follow: false } };
}
export const dynamic = "force-dynamic";

export default async function CustomerAccountPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ saved?: string }> }) {
  const locale = requireLocale((await params).locale);
  const session = await getCustomerSession();
  if (!session) redirect(`/${locale}/account/login?next=/${locale}/account`);
  const m = getMessages(locale);
  const [profile, interestIds, allPutters, cookieStore, { saved }] = await Promise.all([
    getCustomerProfile(session.user.id, locale),
    getCustomerInterestIds(session.user.id),
    getPublishedPutters(),
    cookies(),
    searchParams,
  ]);
  // On a new device, open in the saved language. A language picked on this device still wins.
  if (profile.preferredLocale !== locale && !cookieStore.has(LANGUAGE_CHOICE_COOKIE)) redirect(`/${profile.preferredLocale}/account`);

  const { name, email, createdAt } = session.user;
  const interests = interestIds.flatMap((id) => allPutters.find((putter) => putter.id === id) ?? []);
  const suggestions = interests.length ? [] : allPutters.filter((putter) => putter.status === "available").slice(0, 4);
  const memberSince = new Intl.DateTimeFormat(localeMap[locale], { year: "numeric", month: "long", timeZone: "Asia/Hong_Kong" }).format(new Date(createdAt));
  const greeting = locale.startsWith("zh") ? `${m.account.greeting}，${name}` : `${m.account.greeting}, ${name}`;

  return <div className="account-page">
    <header className="account-hero">
      <div className="shell">
        <div className="account-greeting"><p className="eyebrow">{m.account.memberProfile}</p><h1>{greeting}</h1></div>
        <div className="account-card">
          <div className="account-card-top"><span>{BRAND_NAME}</span><CollectorSeal /></div>
          <dl>
            <div className="account-card-email"><dt>{m.account.email}</dt><dd>{email}</dd></div>
            <div><dt>{m.account.memberSince}</dt><dd>{memberSince}</dd></div>
            <div><dt>{m.account.interestTitle}</dt><dd>{interests.length}</dd></div>
          </dl>
          <SignOutButton locale={locale} label={m.account.signOut} errorLabel={m.ui.genericError} />
        </div>
      </div>
    </header>
    <div className="account-content shell">
      <section className="account-interest-section">
        <div className="section-heading"><h2>{m.account.interestTitle}</h2><p>{interests.length ? m.account.interestIntro : m.account.emptyInterests}</p></div>
        {interests.length ? <div className="product-grid">
          {interests.map((putter) => <div className="saved-item" key={putter.id}>
            <ProductCard putter={putter} locale={locale} statusLabel={m.status[putter.status]} priceOnRequest={m.common.priceOnRequest} />
            <RemoveInterestButton putterId={putter.id} slug={putter.slug} title={productCopy(putter, locale).title} locale={locale} label={m.account.removeInterest} />
          </div>)}
          {interests.length < 4 ? <Link className="saved-item-more" href={`/${locale}/collection`}><span aria-hidden="true">+</span>{m.common.explore}</Link> : null}
        </div> : <>
          {suggestions.length ? <><h3 className="account-suggestions-title">{m.account.suggestions}</h3><ProductGrid putters={suggestions} locale={locale} /></> : null}
          <Link className="text-link" href={`/${locale}/collection`}>{m.common.explore} →</Link>
        </>}
      </section>
      <section className="account-settings-section">
        <div className="account-settings-copy"><h2>{m.account.settingsTitle}</h2><p>{m.account.settingsIntro}</p></div>
        <CustomerProfileForm name={name} email={email} profile={profile} locale={locale} labels={m.account} savedMessage={saved === "1" ? feedback[locale].profileSaved : undefined} />
      </section>
    </div>
  </div>;
}
