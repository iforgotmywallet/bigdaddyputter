"use client";

import { useEffect, useState } from "react";

export function CopyButton({ value, label, copied }: { value: string; label: string; copied: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(timer);
  }, [done]);
  return <button className="admin-secondary" type="button" aria-label={done ? copied : `${label}: ${value}`} onClick={() => { void navigator.clipboard?.writeText(value).then(() => setDone(true), () => undefined); }}>
    <span aria-live="polite">{done ? copied : label}</span>
  </button>;
}
