"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const icons = {
  overview: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  items: "M4 6h16v12H4zM4 15l4.500-4.500 4 4L15 12l5 5M15.500 9h.01",
  categories: "M4 5h6l10 0M4 12h16M4 19h16",
  inquiries: "M4 6h16v12H4zM4 7l8 6 8-6",
  testimonials: "M5 5h14v10h-7l-4 4v-4H5z",
  settings: "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4",
};

export interface AdminNavLink { href: string; label: string; icon: keyof typeof icons; count?: number; countLabel?: string }

export function AdminNavLinks({ links }: { links: AdminNavLink[] }) {
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  // On a phone the tabs scroll sideways, so bring the current one into view.
  useEffect(() => {
    const current = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (nav.current && current) nav.current.scrollLeft = current.offsetLeft - (nav.current.clientWidth - current.clientWidth) / 2;
  }, [pathname]);
  return <nav ref={nav}>{links.map(({ href, label, icon, count, countLabel }) => {
    const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
    return <Link key={href} href={href} aria-current={active ? "page" : undefined}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[icon]} /></svg>{label}
      {count ? <b aria-label={`${count} ${countLabel}`}>{count}</b> : null}
    </Link>;
  })}</nav>;
}
