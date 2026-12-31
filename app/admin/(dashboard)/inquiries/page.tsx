import Image from "next/image";
import Link from "next/link";
import { CopyButton } from "@/components/admin/copy-button";
import { InquiryUpdateForm } from "@/components/admin/inquiry-form";
import { hasDatabase } from "@/db/client";
import { getAdminPutters } from "@/db/queries/admin";
import { listInquiries } from "@/db/queries/inquiries";
import { adminContactMethodLabel, adminDateLocale, adminInquiryStatusLabel } from "@/lib/admin-i18n";
import { getAdminLanguage } from "@/lib/admin-language";
import { emailIn, mailLink, replyLink } from "@/lib/contact-links";
import { stillSource } from "@/lib/images/paths";

const mailIcon = "M3 6h18v12H3zM3 7l9 6 9-6";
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
      const email = emailIn(row.contactValue);
      const reply = email ? null : replyLink(row.contactMethod, row.contactValue);
      return <article key={row.id} className={`inquiry-record is-${row.status}`}>
        <div className="inquiry-content">
          <header>
            <h2>{row.name}</h2><span className={`inquiry-status is-${row.status}`}>{adminInquiryStatusLabel(locale, row.status)}</span>
            <p>{row.countryRegion ? <span>{row.countryRegion}</span> : null}<time dateTime={row.createdAt.toISOString()}>{row.createdAt.toLocaleString(adminDateLocale(locale), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Hong_Kong" })}</time></p>
          </header>
          <p className="inquiry-message">{row.message}</p>
          {item ? <Link className="inquiry-item" href={`/admin/putters/${item.id}`}>
            {item.cover ? <Image src={stillSource(item.cover)} alt="" width={96} height={72} sizes="48px" /> : null}
            <span><small>{m.about}</small>{item.title}</span>
          </Link> : null}
        </div>
        <div className="inquiry-contact">
          <p><small>{email ? adminContactMethodLabel(locale, "email") : adminContactMethodLabel(locale, row.contactMethod)}</small>{row.contactValue}</p>
          <div>
            {email ? <a className="admin-primary" href={mailLink(email, item && `Re: ${item.title}`)} aria-label={`${m.sendEmail}: ${email}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={mailIcon} /></svg>{m.sendEmail}</a> : null}
            {reply ? <a className="admin-primary" href={reply} aria-label={`${reply.startsWith("https") ? m.openWhatsApp : m.call}: ${row.contactValue}`} {...(reply.startsWith("https") ? { target: "_blank", rel: "noreferrer" } : {})}>{reply.startsWith("https") ? m.openWhatsApp : m.call}</a> : null}
            <CopyButton value={email ?? row.contactValue} label={m.copy} copied={m.copied} />
          </div>
        </div>
        <InquiryUpdateForm id={row.id} status={row.status} note={row.internalNote ?? ""} statuses={statuses} labels={{ status: m.status, internalNote: m.internalNote, update: m.update, saving: messages.putterEditor.saving }} />
      </article>;
    })}</div>
  </>;
}
