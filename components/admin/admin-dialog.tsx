"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Native modal: focus, Escape and background inertness are handled by the browser. */
export function AdminDialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);
  return <dialog ref={ref} className="admin-dialog" aria-label={title} onClose={onClose}>
    <h2>{title}</h2>
    {children}
  </dialog>;
}
