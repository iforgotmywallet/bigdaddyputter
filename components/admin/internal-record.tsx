"use client";

import { useState } from "react";
import { MaskedValue } from "@/components/ui/masked-value";
import type { AdminPutterEditorMessages } from "@/lib/admin-i18n";
import { internalNoteFields, internalNoteLimit, isOnRecord, type InternalNotes } from "@/lib/listing-content";

const icons = {
  visible: "M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12Zm10 2.800a2.800 2.800 0 1 0 0-5.600 2.800 2.800 0 0 0 0 5.600Z",
  private: "M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11",
};

/** Marks who can see the fields in a section. */
export function AudienceTag({ audience, label }: { audience: keyof typeof icons; label: string }) {
  return <span className={`admin-audience is-${audience}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[audience]} /></svg>{label}</span>;
}

interface InternalRecordProps {
  data: InternalNotes & { coaStatus?: string | null; serialNumber?: string | null; provenanceSummary?: string | null };
  labels: AdminPutterEditorMessages;
  errors?: Record<string, string>;
}

function MaskedField({ name, label, help, maxLength, value: saved, error, labels }: { name: string; label: string; help?: string; maxLength: number; value?: string | null; error?: string; labels: AdminPutterEditorMessages["internal"] }) {
  const [value, setValue] = useState(saved ?? "");
  return <div className="admin-masked-field">
    <label>
      <span>{label}</span>
      <input name={name} type="text" value={value} onChange={(event) => setValue(event.target.value)} maxLength={maxLength} autoComplete="off" aria-invalid={Boolean(error)} />
      {error ? <small className="admin-field-error">{error}</small> : null}
    </label>
    <p className="admin-visitor-preview"><b>{labels.visitorsSee}</b> {isOnRecord(value) ? <MaskedValue label={labels.onRecord} /> : labels.nothing}</p>
    {help ? <small className="admin-field-help">{help}</small> : null}
  </div>;
}

/** Everything the owner keeps for themselves. None of these values are sent to public pages. */
export function InternalRecord({ data, labels, errors }: InternalRecordProps) {
  const note = (name: string, label: string, value: string | null | undefined, maxLength: number, className?: string) => <label key={name} className={className}>
    <span>{label}</span>
    <textarea name={name} defaultValue={value ?? ""} rows={2} maxLength={maxLength} aria-invalid={Boolean(errors?.[name])} />
    {errors?.[name] ? <small className="admin-field-error">{errors[name]}</small> : null}
  </label>;
  return <fieldset className="admin-internal-record">
    <legend>{labels.internal.title}<AudienceTag audience="private" label={labels.internal.onlyYou} /></legend>
    <p className="admin-fieldset-intro">{labels.internal.intro}</p>
    <div className="admin-form-grid admin-text-pairs">
      <MaskedField name="coaStatus" label={labels.coaStatus} help={labels.coaHelp} maxLength={80} value={data.coaStatus} error={errors?.coaStatus} labels={labels.internal} />
      <MaskedField name="serialNumber" label={labels.serialNumber} maxLength={160} value={data.serialNumber} error={errors?.serialNumber} labels={labels.internal} />
    </div>
    <div className="admin-form-grid admin-text-pairs">
      {internalNoteFields.map((field) => note(field, labels[field], data[field], internalNoteLimit))}
      {note("provenanceSummary", labels.provenanceSummary, data.provenanceSummary, 5000, "admin-span-3")}
    </div>
  </fieldset>;
}
