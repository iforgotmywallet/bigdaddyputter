"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNavLinks({ links }: { links: [href: string, label: string][] }) {
  const pathname = usePathname();
  return <nav>{links.map(([href, label]) => {
    const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
    return <Link key={href} href={href} aria-current={active ? "page" : undefined}>{label}</Link>;
  })}</nav>;
}
