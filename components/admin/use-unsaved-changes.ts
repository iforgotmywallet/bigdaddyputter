"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

function snapshot(form: HTMLFormElement) {
  return JSON.stringify([...new FormData(form)].filter(([name, value]) => typeof value === "string" && !name.startsWith("$")));
}

/** Holds back links and page closing while the form differs from how it was opened. */
export function useUnsavedChanges(formRef: RefObject<HTMLFormElement | null>) {
  const [leavingTo, setLeavingTo] = useState<string | null>(null);
  const opened = useRef<string | null>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    opened.current = snapshot(form);
    const changed = () => form.isConnected && snapshot(form) !== opened.current;
    const onClick = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link?.href || link.target === "_blank" || link.origin !== location.origin || !changed()) return;
      event.preventDefault();
      event.stopPropagation();
      setLeavingTo(link.pathname + link.search);
    };
    const onUnload = (event: BeforeUnloadEvent) => { if (changed()) event.preventDefault(); };
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [formRef]);

  return { leavingTo, stay: () => setLeavingTo(null) };
}
