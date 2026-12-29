"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isAdminLocale, LOCALE_PREFERENCE_COOKIE } from "@/lib/locale-selection";

export async function setLocalePreferenceAction(formData: FormData) {
  const requestedLocale = String(formData.get("locale") ?? "");
  const locale = isAdminLocale(requestedLocale) ? requestedLocale : "zh-hant";
  const requested = String(formData.get("returnTo") ?? "/admin/login");
  const returnTo = requested.startsWith("/admin") && !requested.startsWith("//") ? requested : "/admin/login";
  (await cookies()).set(LOCALE_PREFERENCE_COOKIE, locale, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect(returnTo);
}
