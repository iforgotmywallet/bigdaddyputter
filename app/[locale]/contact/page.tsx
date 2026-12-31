import type { Metadata } from "next";
import { InquiryForm } from "@/components/contact/inquiry-form";
import { siteCopy } from "@/lib/i18n/catalogue";
import { getInquiryContact } from "@/db/queries/customers";
import { getSiteSettings } from "@/db/queries/settings";
import { getCustomerSession } from "@/lib/customer-session";
import { getMessages, requireLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const m = getMessages(requireLocale((await params).locale));
  return { title: m.contact.title, description: m.contact.intro, robots: { index: true, follow: true } };
}
export const dynamic = "force-dynamic";

export default async function Contact({ params }: { params: Promise<{ locale: string }> }) {
  const locale = requireLocale((await params).locale);
  const m = getMessages(locale);
  const [settings, session] = await Promise.all([getSiteSettings(), getCustomerSession()]);
  const customer = session ? await getInquiryContact(session.user, locale) : undefined;
  const externalLinks = [
    ["WhatsApp", settings.whatsappUrl],
    ["Instagram", settings.instagramUrl],
    ["小紅書 / Xiaohongshu", settings.xiaohongshuUrl],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return <div className="shell contact-page"><div className="contact-intro"><p className="eyebrow">{m.contact.eyebrow}</p><h1>{m.contact.title}</h1><p>{m.contact.intro}</p><div className="contact-details"><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>{settings.location ? <span>{siteCopy(settings, locale).location}</span> : null}{settings.wechatId ? <span>WeChat / {settings.wechatId}</span> : null}{externalLinks.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>)}</div></div><InquiryForm locale={locale} labels={{ ...m.contact, contactEmail: m.account.contactEmail, contactPhone: m.account.contactPhone, whatsappNumber: m.account.whatsappNumber, wechatId: m.account.wechatId }} customer={customer} /></div>;
}
