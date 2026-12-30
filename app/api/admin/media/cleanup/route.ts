import { getAdminSession } from "@/lib/auth/session";
import { deleteUnreferencedMedia } from "@/lib/images/media-cleanup";
import { mediaCleanupSchema } from "@/lib/validation/admin";

export const runtime = "nodejs";

export async function DELETE(request: Request) {
  if (!(await getAdminSession())) {
    return Response.json({ error: "Admin authentication required." }, { status: 401 });
  }
  const result = mediaCleanupSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) {
    return Response.json({ error: "Invalid media cleanup request." }, { status: 400 });
  }
  try {
    const cleanup = await deleteUnreferencedMedia(result.data.storageKeys);
    return Response.json(cleanup, {
      status: cleanup.failed.length ? 502 : 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Media cleanup failed", error);
    return Response.json({ error: "Media cleanup is unavailable." }, { status: 503 });
  }
}
