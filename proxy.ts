import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { detectVisitorLocale, isLocale, LANGUAGE_CHOICE_COOKIE } from "@/lib/locale-selection";

export function proxy(request: NextRequest) {
  const chosen = request.cookies.get(LANGUAGE_CHOICE_COOKIE)?.value;
  const locale = isLocale(chosen) ? chosen : detectVisitorLocale(request.headers);

  // Let the root page read the cached database default only when needed.
  if (!locale) return NextResponse.next();

  const destination = request.nextUrl.clone();
  destination.pathname = `/${locale}`;
  const response = NextResponse.redirect(destination);
  // The guess is made again on every visit. Only a language the visitor picks is remembered.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: "/",
};
