"use client";

import { useState } from "react";
import { DEFAULT_ITEM_BRAND } from "@/lib/constants";
import type { AdminPutterEditorMessages } from "@/lib/admin-i18n";

const isDefault = (brand: string) => brand.trim().toLowerCase() === DEFAULT_ITEM_BRAND.toLowerCase();

/** Most items share one brand, so any other is chosen on purpose and typed for that item only. */
export function BrandField({ value, onChange, labels, error }: { value: string; onChange: (brand: string) => void; labels: AdminPutterEditorMessages; error?: string }) {
  // Keeps the text box open while someone types a name that begins with the default brand.
  const [typing, setTyping] = useState(false);
  const isOther = typing || !isDefault(value);
  return <div className="admin-brand-field">
    <label>
      <span>{labels.brand}<span className="admin-required-mark" aria-hidden="true">*</span></span>
      <select value={isOther ? "other" : "default"} aria-invalid={!isOther && Boolean(error)} onChange={(event) => {
        const other = event.target.value === "other";
        setTyping(other);
        onChange(other ? "" : DEFAULT_ITEM_BRAND);
      }}>
        <option value="default">{DEFAULT_ITEM_BRAND}</option>
        <option value="other">{labels.brandOther}</option>
      </select>
    </label>
    {isOther
      ? <input key="other" name="brand" value={value} autoFocus={typing} aria-label={labels.brandOtherName} placeholder={labels.brandOtherName} required maxLength={100} pattern=".*\S.*" aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => { setTyping(false); if (isDefault(value)) onChange(DEFAULT_ITEM_BRAND); }} />
      : <input key="default" type="hidden" name="brand" value={DEFAULT_ITEM_BRAND} />}
    {error ? <small className="admin-field-error">{error}</small> : null}
  </div>;
}
