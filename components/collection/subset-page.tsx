import type { ReactNode } from "react";
import Link from "next/link";
import { ProductGrid } from "@/components/collection/product-grid";
import { getMessages } from "@/lib/i18n";
import type { Locale, Putter } from "@/lib/types";

export function SubsetPage({ locale, eyebrow, title, intro, putters, empty, children }: { locale: Locale; eyebrow: string; title: string; intro: string; putters: Putter[]; empty: string; children?: ReactNode }) {
  return <><header className="page-hero"><div className="shell page-hero-grid"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div><p className="page-hero-copy">{intro}</p></div></header><section className={`home-section shell${children ? " has-refine-bar" : ""}`}><h2 className="sr-only">{title}</h2>{children}{putters.length ? <ProductGrid putters={putters} locale={locale} priorityCount={4} /> : <div className="empty-view"><p>{empty}</p><Link className="button button-dark" href={`/${locale}/collection`}>{getMessages(locale).common.explore}</Link></div>}</section></>;
}
