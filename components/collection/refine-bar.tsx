"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type FormEvent } from "react";
import type { CollectionFilters } from "@/lib/types";

interface RefineBarProps {
  filters: CollectionFilters;
  categories: { slug: string; name: string }[];
  sorts: { value: CollectionFilters["sort"]; label: string }[];
  resultText: string;
  labels: { search: string; placeholder: string; category: string; all: string; sort: string; clear: string };
}

/** One row of controls that update the list as they change. */
export function RefineBar({ filters, categories, sorts, resultText, labels }: RefineBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pending, startTransition] = useTransition();
  useEffect(() => () => clearTimeout(timer.current), []);

  function update(delay = 0) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!form.current) return;
      const query = new URLSearchParams();
      for (const [name, value] of new FormData(form.current)) {
        if (typeof value === "string" && value.trim() && !(name === "sort" && value === sorts[0].value)) query.set(name, value.trim());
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
    form.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[name]").forEach((field) => { field.value = field.name === "sort" ? sorts[0].value : ""; });
    update();
  }

  return <form ref={form} className="refine-bar" role="search" aria-busy={pending} onInput={onInput} onCompositionEnd={() => update(300)} onSubmit={(event) => { event.preventDefault(); update(); }}>
    <label className="filter-field refine-search"><span>{labels.search}</span><input type="search" name="q" defaultValue={filters.search ?? ""} placeholder={labels.placeholder} maxLength={100} enterKeyHint="search" autoComplete="off" /></label>
    <label className="filter-field"><span>{labels.category}</span><select name="category" defaultValue={filters.category ?? ""}><option value="">{labels.all}</option>{categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select></label>
    <label className="filter-field"><span>{labels.sort}</span><select name="sort" defaultValue={filters.sort}>{sorts.map((sort) => <option key={sort.value} value={sort.value}>{sort.label}</option>)}</select></label>
    <p className="refine-summary"><span role="status">{resultText}</span>{filters.search || filters.category ? <button type="button" onClick={clear}>{labels.clear}</button> : null}</p>
  </form>;
}
