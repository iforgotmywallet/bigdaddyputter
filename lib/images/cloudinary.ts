import "server-only";

import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { isManagedCloudinaryKey, mediaKindForKey, productMediaKey, VIDEO_EAGER_VERSIONS, type MediaKind } from "@/lib/images/paths";

function getCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not configured");
  }
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return { cloudName, apiKey, apiSecret };
}

export function createCloudinaryUploadSignature(kind: MediaKind) {
  const { cloudName, apiKey, apiSecret } = getCredentials();
  const storageKey = productMediaKey(kind, randomUUID());
  // Every signed parameter must be posted with the file exactly as it is here.
  const parameters: Record<string, string> = {
    public_id: storageKey,
    timestamp: String(Math.floor(Date.now() / 1000)),
    ...(kind === "video" ? { eager: VIDEO_EAGER_VERSIONS, eager_async: "true" } : {}),
  };
  const signature = cloudinary.utils.api_sign_request(parameters, apiSecret);
  return { cloudName, kind, storageKey, parameters: { ...parameters, api_key: apiKey, signature } };
}

export async function deleteCloudinaryImage(storageKey: string) {
  if (!isManagedCloudinaryKey(storageKey)) throw new Error("Invalid Cloudinary product image key");
  getCredentials();
  return cloudinary.uploader.destroy(storageKey, { invalidate: true, resource_type: mediaKindForKey(storageKey) });
}
