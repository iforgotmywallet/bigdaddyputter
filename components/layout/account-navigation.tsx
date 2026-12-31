"use client";

import Link from "next/link";
import { customerAuthClient } from "@/lib/customer-auth-client";
import type { Locale } from "@/lib/types";

export function AccountIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.75" /><path d="M4.5 20c.8-3.9 3.7-6 7.5-6s6.700 2.100 7.500 6" /></svg>;
}

export function AccountNavigation({ locale, profileLabel, signInLabel, className = "account-link", onClick }: { locale: Locale; profileLabel: string; signInLabel: string; className?: string; onClick?: () => void }) {
  const { data: session } = customerAuthClient.useSession();
  return <Link className={className} href={`/${locale}/account`} onClick={onClick}><AccountIcon />{session ? profileLabel : signInLabel}</Link>;
}
