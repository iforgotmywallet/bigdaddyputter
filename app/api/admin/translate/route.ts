import { getAdminSession } from "@/lib/auth/session";
import { translateListing, TranslationError } from "@/lib/translation";
import { translateRequestSchema } from "@/lib/validation/admin";

export const runtime = "nodejs";
export const maxDuration = 120;

// The editor sends one request per language so each tab fills in as soon as it is ready.
export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = translateRequestSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return Response.json({ error: "invalid" }, { status: 400 });
  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(110_000)]);
    return Response.json({ text: await translateListing(result.data, signal) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const code = error instanceof TranslationError ? error.code : "failed";
    console.error(`Could not translate listing into ${result.data.locale}`, error);
    return Response.json({ error: code }, { status: code === "failed" ? 502 : 503 });
  }
}
