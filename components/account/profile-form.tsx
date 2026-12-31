"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { updateCustomerProfileAction, type ProfileActionState } from "@/app/[locale]/account/actions";
import type { CustomerProfile } from "@/db/queries/customers";
import { locales, type Locale } from "@/lib/types";
import { languageNames } from "@/lib/locale-selection";

interface ProfileLabels {
  preferences: string; displayName: string; email: string; emailLocked: string; preferredLanguage: string; region: string; phone: string; preferredContact: string;
  contactEmail: string; contactPhone: string; contactWhatsapp: string; contactWechat: string; whatsappNumber: string; wechatId: string;
  updatesOptIn: string; saveSettings: string; saving: string;
}

export function CustomerProfileForm({ name, email, profile, locale, labels, savedMessage }: { name: string; email: string; profile: CustomerProfile; locale: Locale; labels: ProfileLabels; savedMessage?: string }) {
  const initialState: ProfileActionState = savedMessage ? { status: "success", message: savedMessage } : { status: "idle", message: "" };
  const [state, action, pending] = useActionState(updateCustomerProfileAction, initialState);
  const [method, setMethod] = useState(profile.contactPreference);

  // The confirmation after a language change arrives in the address. Drop it so a reload does not repeat it.
  useEffect(() => {
    if (savedMessage) window.history.replaceState(null, "", window.location.pathname);
  }, [savedMessage]);

  // Submitting through the form's own action would reset the fields, losing edits when there is an error.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  const methods = [["email", labels.contactEmail], ["phone", labels.contactPhone], ["whatsapp", labels.contactWhatsapp], ["wechat", labels.contactWechat]] as const;
  const contactLabel = { email: labels.phone, phone: labels.contactPhone, whatsapp: labels.whatsappNumber, wechat: labels.wechatId }[method];
  const errors = state.errors ?? {};

  return <form className="profile-form" onSubmit={submit}>
    <input type="hidden" name="locale" value={locale} />
    <fieldset>
      <legend>{labels.preferences}</legend>
      <div className="profile-fields">
        <label><span>{labels.displayName}</span><input name="name" autoComplete="name" defaultValue={name} minLength={2} maxLength={80} required aria-invalid={Boolean(errors.name)} />{errors.name ? <small className="field-error">{errors.name}</small> : null}</label>
        <label><span>{labels.email}</span><input value={email} disabled /><small>{labels.emailLocked}</small></label>
        <label><span>{labels.preferredLanguage}</span><select name="preferredLocale" defaultValue={profile.preferredLocale}>{locales.map((item) => <option key={item} lang={item} value={item}>{languageNames[item]}</option>)}</select></label>
        <label><span>{labels.region}</span><input name="countryRegion" defaultValue={profile.countryRegion} maxLength={100} autoComplete="country-name" /></label>
      </div>
    </fieldset>
    <fieldset>
      <legend>{labels.preferredContact}</legend>
      <div className="contact-methods">{methods.map(([value, label]) => <label key={value}><input type="radio" name="contactPreference" value={value} checked={method === value} onChange={() => setMethod(value)} /><span>{label}</span></label>)}</div>
      <label><span>{contactLabel}</span><input name="phone" type={method === "wechat" ? "text" : "tel"} defaultValue={profile.phone} maxLength={40} autoComplete={method === "wechat" ? "off" : "tel"} required={method !== "email"} aria-invalid={Boolean(errors.phone)} />{errors.phone ? <small className="field-error">{errors.phone}</small> : null}</label>
      <label className="profile-check"><input type="checkbox" name="marketingOptIn" defaultChecked={profile.marketingOptIn} /><span>{labels.updatesOptIn}</span></label>
    </fieldset>
    <div className="profile-submit">
      <button className="button button-dark" type="submit" disabled={pending}>{pending ? labels.saving : labels.saveSettings}</button>
      {state.message && !pending ? <p className={`profile-alert ${state.status}`} role={state.status === "error" ? "alert" : "status"}>{state.message}</p> : null}
    </div>
  </form>;
}
