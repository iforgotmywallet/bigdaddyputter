import Image from "next/image";
import Link from "next/link";
import { getMessages } from "@/lib/i18n";
import { productCopy } from "@/lib/i18n/catalogue";
import { stillSource } from "@/lib/images/paths";
import type { Locale, Putter } from "@/lib/types";

export function ShowcasePieces({ putters, locale, headingLevel: Heading = "h2", priority = false }: { putters: Putter[]; locale: Locale; headingLevel?: "h2" | "h3"; priority?: boolean }) {
  const m = getMessages(locale);
  return <div className="showcase-pieces">{putters.map((putter, index) => {
    const copy = productCopy(putter, locale);
    const cover = putter.images.find((image) => image.isPrimary) ?? putter.images[0];
    const href = `/${locale}/collection/${putter.slug}`;
    const note = copy.collectorNotes || copy.overview;
    return <article className="showcase-piece" key={putter.id}>
      <Link className="showcase-image" href={href} tabIndex={-1} aria-hidden="true">
        {cover ? <Image src={stillSource(cover.src)} alt="" width={cover.width} height={cover.height} sizes="(max-width: 800px) 100vw, 58vw" priority={priority && index === 0} /> : null}
      </Link>
      <div className="showcase-copy">
        <p className="showcase-maker">{[putter.brand, putter.releaseYear].filter(Boolean).join(" · ")}</p>
        <Heading><Link href={href}>{copy.title}</Link></Heading>
        {note ? <p className="showcase-note">{note}</p> : null}
        <Link className="text-link" href={href} aria-label={`${m.common.viewDetails}: ${copy.title}`}>{m.common.viewDetails}</Link>
      </div>
    </article>;
  })}</div>;
}
