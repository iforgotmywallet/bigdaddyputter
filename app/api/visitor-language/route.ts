import { detectVisitorLocale } from "@/lib/locale-selection";

/** Pages are cached for everyone, so the browser asks separately for this visitor's language. */
export function GET(request: Request) {
  return Response.json({ locale: detectVisitorLocale(request.headers) }, { headers: { "Cache-Control": "private, no-store" } });
}
