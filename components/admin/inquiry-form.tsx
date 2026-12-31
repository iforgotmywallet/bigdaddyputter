"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { updateInquiryAction, type AdminActionState } from "@/app/admin/actions";

const initialState: AdminActionState = { status: "idle", message: "" };

export function InquiryUpdateForm({ id, status, note, statuses, labels }: { id: string; status: string; note: string; statuses: { value: string; label: string }[]; labels: { status: string; internalNote: string; update: string; saving: string } }) {
  const [state, action, pending] = useActionState(updateInquiryAction, initialState);
  // Submitting through the form's own action would show the previous status again after saving.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }
  return <form className="inquiry-update" onSubmit={submit}>
    <input type="hidden" name="id" value={id} />
    <label><span>{labels.status}</span><select name="status" defaultValue={status}>{statuses.map(({ value, label }) => <option value={value} key={value}>{label}</option>)}</select></label>
    <label><span>{labels.internalNote}</span><textarea name="internalNote" defaultValue={note} maxLength={4000} rows={1} /></label>
    <button className="admin-secondary" type="submit" disabled={pending}>{pending ? labels.saving : labels.update}</button>
    {state.message && !pending ? <p className={state.status === "error" ? "is-error" : undefined} role="status">{state.message}</p> : null}
  </form>;
}
