"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { submitInquiry, type InquiryState } from "@/app/actions/inquiry";
import type { InquiryContact } from "@/db/queries/customers";
import type { Locale } from "@/lib/types";

const initialState: InquiryState = { status: "idle", message: "", errors: {} };

interface Labels { contactEmail: string; contactPhone: string; whatsappNumber: string; wechatId: string; attachedProduct: string; regarding: string; name: string; contactMethod: string; region: string; message: string; consent: string; submit: string; submitting: string; success: string; successAlt: string; error: string; invalidField: string; honeypot: string; }

export function InquiryForm({ locale, labels, putterId, productTitle, customer }: { locale: Locale; labels: Labels; putterId?: string; productTitle?: string; customer?: InquiryContact }) {
  const [state, action, pending] = useActionState(submitInquiry, initialState);

  const [method, setMethod] = useState<InquiryContact["contactMethod"]>(customer?.contactMethod ?? "email");
  const contact = {
    email: { label: labels.contactEmail, type: "email", autoComplete: "email" },
    phone: { label: labels.contactPhone, type: "tel", autoComplete: "tel" },
    whatsapp: { label: labels.whatsappNumber, type: "tel", autoComplete: "tel" },
    wechat: { label: labels.wechatId, type: "text", autoComplete: "off" },
  }[method];
  const required = <i className="required-mark" aria-hidden="true">*</i>;

  // Submitting through the form's own action would reset the fields, losing the message when there is an error.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  if (state.status === "success") return <div className="form-success" role="status"><span aria-hidden="true">✓</span><h2>{labels.success}</h2><p>{labels.successAlt}</p></div>;
  return (
    <form className="inquiry-form" onSubmit={submit} noValidate>
      <input type="hidden" name="locale" value={locale} /><input type="hidden" name="putterId" value={putterId ?? ""} /><input type="hidden" name="sourceUrl" value="" />
      {productTitle ? <div className="attached-product"><span>{labels.attachedProduct}</span><strong>{productTitle}</strong></div> : null}
      {state.status === "error" ? <p className="error-summary" role="alert">{labels.error}</p> : null}
      <div className="form-row">
        <label><span>{labels.name}{required}</span><input name="name" autoComplete="name" defaultValue={customer?.name} aria-invalid={Boolean(state.errors.name)} required />{state.errors.name ? <small>{labels.invalidField}</small> : null}</label>
        <label><span>{labels.region}</span><input name="countryRegion" autoComplete="country-name" defaultValue={customer?.countryRegion} /></label>
      </div>
      <div className="form-row">
        <label><span>{labels.contactMethod}</span><select name="contactMethod" value={method} onChange={(event) => setMethod(event.target.value as typeof method)}><option value="email">{labels.contactEmail}</option><option value="phone">{labels.contactPhone}</option><option value="whatsapp">WhatsApp</option><option value="wechat">WeChat</option></select></label>
        <label><span>{contact.label}{required}</span><input name="contactValue" type={contact.type} autoComplete={contact.autoComplete} defaultValue={customer?.contactValue} aria-invalid={Boolean(state.errors.contactValue)} required />{state.errors.contactValue ? <small>{labels.invalidField}</small> : null}</label>
      </div>
      <label><span>{labels.message}{required}</span><textarea name="message" rows={6} aria-invalid={Boolean(state.errors.message)} defaultValue={productTitle ? `${labels.regarding}: ${productTitle}\n\n` : ""} required />{state.errors.message ? <small>{labels.invalidField}</small> : null}</label>
      <label className="honeypot" aria-hidden="true"><span>{labels.honeypot}</span><input name="company" tabIndex={-1} autoComplete="off" /></label>
      <label className="consent"><input type="checkbox" name="consent" aria-invalid={Boolean(state.errors.consent)} required /><span>{labels.consent}{required}</span></label>
      <button className="button button-dark form-submit" type="submit" disabled={pending}>{pending ? labels.submitting : labels.submit}</button>
    </form>
  );
}
