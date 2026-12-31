"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type FormEvent } from "react";

/** The first option is the default. It stays out of the address. */
export interface RefineSelect { name: string; label: string; value: string; options: { value: string; label: string }[] }

interface RefineBarProps {
  search: string;
  selects: RefineSelect[];
  resultText: string;
  labels: { search: string; placeholder: string; clear: string };
}

/** One row of controls that update the list as they change. */
export function RefineBar({ search, selects, resultText, labels }: RefineBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pending, startTransition] = useTransition();
  useEffect(() => () => clearTimeout(timer.current), []);
  const defaults = Object.fromEntries(selects.map(({ name, options }) => [name, options[0].value]));
  const refined = Boolean(search) || selects.some(({ name, value }) => value !== defaults[name]);

  function update(delay = 0) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!form.current) return;
      const query = new URLSearchParams();
      for (const [name, value] of new FormData(form.current)) {
        if (typeof value === "string" && value.trim() && value !== defaults[name]) query.set(name, value.trim());
      }
      startTransition(() => router.replace(query.size ? `${pathname}?${query}` : pathname, { scroll: false }));
    }, delay);
  }
  function onInput(event: FormEvent<HTMLFormElement>) {
    // Wait for Chinese and other composed input to be confirmed before searching.
    if ((event.nativeEvent as InputEvent).isComposing) return;
    update(event.target instanceof HTMLInputElement ? 300 : 0);
  }
  function clear() {
    form.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[name]").forEach((field) => { field.value = defaults[field.name] ?? ""; });
    update();
  }

  return <form ref={form} className="refine-bar" role="search" aria-busy={pending} data-selects={selects.length} onInput={onInput} onCompositionEnd={() => update(300)} onSubmit={(event) => { event.preventDefault(); update(); }}>
    <label className="filter-field refine-search"><span>{labels.search}</span><input type="search" name="q" defaultValue={search} placeholder={labels.placeholder} maxLength={100} enterKeyHint="search" autoComplete="off" /></label>
    {selects.map(({ name, label, value, options }) => <label className="filter-field" key={name}><span>{label}</span><select name={name} defaultValue={value}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>)}
    <p className="refine-summary"><span role="status">{resultText}</span>{refined ? <button type="button" onClick={clear}>{labels.clear}</button> : null}</p>
  </form>;
}
