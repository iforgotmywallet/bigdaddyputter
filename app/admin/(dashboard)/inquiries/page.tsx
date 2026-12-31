import Link from "next/link";
import { InquiryUpdateForm } from "@/components/admin/inquiry-form";
import { hasDatabase } from "@/db/client";
import { getAdminPutters } from "@/db/queries/admin";
import { listInquiries } from "@/db/queries/inquiries";
import { adminContactMethodLabel, adminDateLocale, adminInquiryStatusLabel } from "@/lib/admin-i18n";
import { getAdminLanguage } from "@/lib/admin-language";
import { replyLink } from "@/lib/contact-links";

const inquiryStatuses = ["new", "contacted", "closed"] as const;

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const databaseReady = hasDatabase();
  const [rows, { locale, messages }, query] = await Promise.all([databaseReady ? listInquiries() : [], getAdminLanguage(), searchParams]);
  const items = rows.some((row) => row.putterId) ? await getAdminPutters(locale) : [];
  const m = messages.inquiries;
  const statuses = inquiryStatuses.map((value) => ({ value, label: adminInquiryStatusLabel(locale, value) }));
  const current = inquiryStatuses.find((status) => status === query.status);
  const visible = current ? rows.filter((row) => row.status === current) : rows;

  return <>
    <header className="admin-page-header">
      <h1>{m.title}</h1>
      {rows.length ? <a className="admin-secondary" href="/admin/inquiries/export" download>{m.export}</a> : null}
    </header>
    {!databaseReady ? <p className="admin-alert error">{m.databaseRequired}</p> : null}
    {databaseReady && !rows.length ? <p className="admin-empty-state">{m.empty}</p> : null}
    {rows.length ? <nav className="admin-tabs" aria-label={m.status}>
      <Link href="/admin/inquiries" aria-current={current ? undefined : "page"}>{m.all} <span>{rows.length}</span></Link>
      {statuses.map(({ value, label }) => <Link key={value} href={`/admin/inquiries?status=${value}`} aria-current={current === value ? "page" : undefined}>{label} <span>{rows.filter((row) => row.status === value).length}</span></Link>)}
    </nav> : null}
    {rows.length && !visible.length ? <p className="admin-empty-state">{m.noneInView}</p> : null}
    <div className="inquiry-list">{visible.map((row) => {
      const item = items.find(({ id }) => id === row.putterId);
      const reply = replyLink(row.contactMethod, row.contactValue);
      return <article key={row.id} className="inquiry-record">
        <header>
          <h2>{row.name}</h2><span className={`inquiry-status is-${row.status}`}>{adminInquiryStatusLabel(locale, row.status)}</span>
          <time dateTime={row.createdAt.toISOString()}>{row.createdAt.toLocaleString(adminDateLocale(locale), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Hong_Kong" })}</time>
        </header>
        <dl>
          <div><dt>{adminContactMethodLabel(locale, row.contactMethod)}</dt><dd>{reply ? <a href={reply} {...(reply.startsWith("https") ? { target: "_blank", rel: "noreferrer" } : {})}>{row.contactValue}</a> : row.contactValue}</dd></div>
          {row.countryRegion ? <div><dt>{m.region}</dt><dd>{row.countryRegion}</dd></div> : null}
          {item ? <div><dt>{m.about}</dt><dd><Link href={`/admin/putters/${item.id}`}>{item.title}</Link></dd></div> : null}
        </dl>
        <p className="inquiry-message">{row.message}</p>
        <InquiryUpdateForm id={row.id} status={row.status} note={row.internalNote ?? ""} statuses={statuses} labels={{ status: m.status, internalNote: m.internalNote, update: m.update, saving: messages.putterEditor.saving }} />
      </article>;
    })}</div>
  </>;
}
