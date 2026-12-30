import { createCloudinaryUploadSignature } from "@/lib/images/cloudinary";
import { getAdminSession } from "@/lib/auth/session";
import { hasDatabase } from "@/db/client";
import { uploadRequestSchema } from "@/lib/validation/admin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return Response.json({ error: "Admin authentication required." }, { status: 401 });
  }
  if (!hasDatabase()) {
    return Response.json({ error: "Database configuration required." }, { status: 503 });
  }
  const result = uploadRequestSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) {
    return Response.json({ error: "Choose between 1 and 12 images or videos." }, { status: 400 });
  }
  try {
    return Response.json({ uploads: result.data.kinds.map(createCloudinaryUploadSignature) }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Cloudinary signing failed", error);
    return Response.json({ error: "Cloudinary is not configured." }, { status: 503 });
  }
}
