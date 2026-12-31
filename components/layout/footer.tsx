import Link from "next/link";
import { CollectorSeal } from "@/components/ui/collector-seal";
import type { Locale } from "@/lib/types";

interface FooterProps { locale: Locale; location: string; brandName: string; logoText: string; note: string; rights: string; admin: string; privacy: string; navigation: string; links: [path: string, label: string][]; }

export function Footer({ locale, location, brandName, logoText, note, rights, admin, privacy, navigation, links }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div><p className="footer-mark">{logoText}</p><p>{note}</p><CollectorSeal /></div>
        <nav className="footer-nav" aria-label={navigation}>{links.map(([path, label]) => <Link key={path} href={`/${locale}${path}`}>{label}</Link>)}</nav>
        <div className="footer-col"><span>{location}</span><span>22.3193° N, 114.1694° E</span></div>
      </div>
      <div className="shell footer-base"><span>© {new Date().getFullYear()} {brandName}</span><span>{rights}</span><span className="footer-legal"><Link href={`/${locale}/privacy`}>{privacy}</Link><Link href="/admin">{admin}</Link></span></div>
    </footer>
  );
}
