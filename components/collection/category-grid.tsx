import { categoryCopy, productCopy } from "@/lib/i18n/catalogue";
import { stillSource } from "@/lib/images/paths";
import { itemCount } from "@/lib/formatting";
import { isAdminLocale } from "@/lib/locale-selection";
import Image from "next/image";
import Link from "next/link";
import type { CatalogCategory, Locale, Putter } from "@/lib/types";

export function CategoryGrid({ categories, items, locale, countLabel, browseLabel }: { categories: CatalogCategory[]; items: Putter[]; locale: Locale; countLabel: string; browseLabel: string }) {
  return <div className="category-grid">
    {categories.map((category, index) => {
      const copy = categoryCopy(category, locale);
      const categoryItems = items.filter((item) => item.catalogCategory?.id === category.id);
      const cover = categoryItems[0]?.images.find((image) => image.isPrimary) ?? categoryItems[0]?.images[0];
      return <article className="category-card" key={category.id}>
        <Link className="category-card-image" href={`/${locale}/collection/category/${category.slug}`} aria-label={`${browseLabel}: ${copy.name}`}>
          {cover ? <Image src={stillSource(cover.src)} alt={isAdminLocale(locale) ? cover.alt[locale] : productCopy(categoryItems[0], locale).title} width={cover.width} height={cover.height} sizes="(max-width: 700px) 50vw, 25vw" priority={index < 2} /> : <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>}
        </Link>
        <div className="category-card-copy">
          <p>{itemCount(categoryItems.length, countLabel, locale)}</p>
          <h3><Link href={`/${locale}/collection/category/${category.slug}`}>{copy.name}</Link></h3>
          <span>{copy.description}</span>
        </div>
      </article>;
    })}
  </div>;
}
