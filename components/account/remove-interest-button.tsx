"use client";

import { useActionState } from "react";
import { setCustomerInterestAction, type InterestActionState } from "@/app/[locale]/account/actions";
import type { Locale } from "@/lib/types";

const initialState: InterestActionState = { status: "idle", message: "", interested: true };

export function RemoveInterestButton({ putterId, slug, title, locale, label }: { putterId: string; slug: string; title: string; locale: Locale; label: string }) {
  const [state, action, pending] = useActionState(setCustomerInterestAction, initialState);
  return <form className="saved-item-remove" action={action}>
    <input type="hidden" name="putterId" value={putterId} />
    <input type="hidden" name="slug" value={slug} />
    <input type="hidden" name="locale" value={locale} />
    <input type="hidden" name="intent" value="remove" />
    <button type="submit" disabled={pending} aria-label={`${label}: ${title}`}><span aria-hidden="true">♥</span> {label}</button>
    {state.status === "error" ? <p className="interest-error" role="alert">{state.message}</p> : null}
  </form>;
}
