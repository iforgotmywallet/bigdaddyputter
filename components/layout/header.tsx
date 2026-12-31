"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LOCALE_PREFERENCE_COOKIE } from "@/lib/locale-selection";
import type { Locale } from "@/lib/types";
import { AccountIcon, AccountNavigation } from "@/components/layout/account-navigation";
import { LanguageSelector } from "@/components/layout/language-selector";
import { logoutAdminFromPublicAction } from "@/app/admin/actions";
import { shouldStartWithSolidHeader } from "@/lib/navigation/header-state";

interface HeaderProps {
  locale: Locale;
  logoText: string;
  announcement?: string;
  labels: { collection: string; newArrivals: string; available: string; showcase: string; about: string; contact: string; menu: string; close: string; profile: string; signIn: string };
  utilityLabels: { homeLabel: string; primaryNavigation: string; mobileNavigation: string; languageSelector: string };
  adminSessionLabels: { badge: string; warning: string; openAdmin: string; logout: string };
  customerAuthEnabled: boolean;
}

export function Header({ locale, logoText, announcement, labels, utilityLabels, adminSessionLabels, customerAuthEnabled }: HeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [adminSessionActive, setAdminSessionActive] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    document.cookie = `${LOCALE_PREFERENCE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }, [locale]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/session", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() as Promise<{ active: boolean }> : { active: false })
      .then((session) => setAdminSessionActive(session.active))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) setAdminSessionActive(false);
      });
    return () => controller.abort();
  }, [pathname]);

  // The open menu covers the page, so keep the page still and let Escape close it.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const isCurrent = (href: string) => pathname === `/${locale}${href}` || pathname.startsWith(`/${locale}${href}/`);
  const nav = [
    ["/collection", labels.collection], ["/new-arrivals", labels.newArrivals], ["/available", labels.available],
    ["/showcase", labels.showcase], ["/about", labels.about], ["/contact", labels.contact],
  ];
  const startsSolid = shouldStartWithSolidHeader(pathname, locale);

  return (
    <header className={`site-header ${startsSolid || solid || open ? "is-solid" : ""} ${adminSessionActive ? "has-admin-session" : ""}`}>
      {adminSessionActive ? <div className="admin-session-banner" role="status" aria-live="polite">
        <span className="admin-session-badge"><i aria-hidden="true" />{adminSessionLabels.badge}</span>
        <p>{adminSessionLabels.warning}</p>
        <div className="admin-session-actions">
          <Link href="/admin">{adminSessionLabels.openAdmin}</Link>
          <form action={logoutAdminFromPublicAction}>
            <input type="hidden" name="adminLocale" value={locale} />
            <input type="hidden" name="destination" value={`/${locale}`} />
            <button type="submit">{adminSessionLabels.logout}</button>
          </form>
        </div>
      </div> : null}
      {announcement ? <div className="announcement">{announcement}</div> : null}
      <div className="header-row shell">
        <Link className="wordmark" href={`/${locale}`} aria-label={utilityLabels.homeLabel}>{logoText}</Link>
        <nav className="desktop-nav" aria-label={utilityLabels.primaryNavigation}>
          {nav.map(([href, label]) => <Link key={href} aria-current={isCurrent(href) ? "page" : undefined} href={`/${locale}${href}`}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          {adminSessionActive ? <Link className="account-link admin-account-link" href="/admin"><span className="account-dot" aria-hidden="true" />{adminSessionLabels.openAdmin}</Link> : customerAuthEnabled ? <AccountNavigation locale={locale} profileLabel={labels.profile} signInLabel={labels.signIn} /> : <Link className="account-link" href={`/${locale}/account/login`}><AccountIcon />{labels.signIn}</Link>}
          <LanguageSelector locale={locale} label={utilityLabels.languageSelector} closeLabel={labels.close} />
          <button className="menu-toggle" type="button" aria-label={open ? labels.close : labels.menu} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((value) => !value)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={open ? "M5 5l14 14M19 5L5 19" : "M3 8h18M3 16h18"} /></svg>
          </button>
        </div>
      </div>
      <div id="mobile-menu" className={`mobile-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <nav aria-label={utilityLabels.mobileNavigation}>
          {nav.map(([href, label]) => <Link key={href} aria-current={isCurrent(href) ? "page" : undefined} href={`/${locale}${href}`} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        {adminSessionActive ? <Link className="button button-outline" href="/admin" onClick={() => setOpen(false)}>{adminSessionLabels.openAdmin}</Link>
          : customerAuthEnabled ? <AccountNavigation className="button button-outline" locale={locale} profileLabel={labels.profile} signInLabel={labels.signIn} onClick={() => setOpen(false)} />
            : <Link className="button button-outline" href={`/${locale}/account/login`} onClick={() => setOpen(false)}><AccountIcon />{labels.signIn}</Link>}
      </div>
    </header>
  );
}
