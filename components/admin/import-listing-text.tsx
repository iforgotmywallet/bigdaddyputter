"use client";

import { useState, useTransition } from "react";
import { importListingTextAction, type ImportedListing } from "@/app/admin/actions";
import { formatAdminMessage, type AdminPutterEditorMessages } from "@/lib/admin-i18n";

export interface ImportSource { id: string; label: string }

export function ImportListingText({ sources, labels, onImport }: {
  sources: ImportSource[];
  labels: AdminPutterEditorMessages["importText"];
  /** Fills the form and returns a function that puts the previous text back. */
  onImport: (listing: ImportedListing) => () => void;
}) {
  const [selected, setSelected] = useState("");
  const [imported, setImported] = useState<{ label: string; undo: () => void } | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function importText() {
    const source = sources.find((item) => item.id === selected);
    if (!source) return;
    setFailed(false);
    startTransition(async () => {
      const listing = await importListingTextAction(source.id).catch(() => null);
      if (!listing) return setFailed(true);
      setImported({ label: source.label, undo: onImport(listing) });
    });
  }

  return <section className="admin-import-text">
    <label>
      <span>{labels.label}</span>
      <select value={selected} onChange={(event) => setSelected(event.target.value)}>
        <option value="">{labels.placeholder}</option>
        {sources.map((source) => <option key={source.id} value={source.id}>{source.label}</option>)}
      </select>
    </label>
    <button className="admin-secondary" type="button" onClick={importText} disabled={!selected || pending}>{pending ? labels.importing : labels.import}</button>
    <p role="status">
      {failed ? labels.failed : imported ? formatAdminMessage(labels.done, { name: imported.label }) : labels.help}
      {imported && !failed ? <button type="button" onClick={() => { imported.undo(); setImported(null); }}>{labels.undo}</button> : null}
    </p>
  </section>;
}
