import "server-only";

import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { MEDIA_BUCKET, MEDIA_ORIGIN, MEDIA_REGION } from "@/lib/images/bucket";
import { isManagedMediaKey, MAX_FILE_BYTES, MEDIA_TYPES, mediaKindForKey, productMediaKey, videoPoster, type MediaKind, type MediaType } from "@/lib/images/paths";

const UPLOAD_EXPIRY_SECONDS = 60 * 60;

export interface SignedPost {
  url: string;
  fields: Record<string, string>;
}

export interface MediaUpload {
  storageKey: string;
  src: string;
  file: SignedPost;
  /** Videos only. The browser uploads a still frame next to the video. */
  poster?: SignedPost;
}

let client: S3Client | undefined;

function getClient() {
  // Not the AWS_* names: Vercel and Netlify reserve those for themselves.
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!accessKeyId || !secretAccessKey) throw new Error("S3 environment variables are not configured");
  client ??= new S3Client({ region: MEDIA_REGION, credentials: { accessKeyId, secretAccessKey } });
  return client;
}

/** S3 itself enforces the key, type and size limit signed here. */
async function signPost(key: string, type: MediaType, kind: MediaKind): Promise<SignedPost> {
  const { fields } = await createPresignedPost(getClient(), {
    Bucket: MEDIA_BUCKET,
    Key: key,
    Fields: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
    Conditions: [["content-length-range", 1, MAX_FILE_BYTES[kind]]],
    Expires: UPLOAD_EXPIRY_SECONDS,
  });
  // The Content-Security-Policy allows exactly this origin.
  return { url: `${MEDIA_ORIGIN}/`, fields };
}

export async function createMediaUpload(type: MediaType): Promise<MediaUpload> {
  const { kind } = MEDIA_TYPES[type];
  const storageKey = productMediaKey(type, randomUUID());
  return {
    storageKey,
    src: `${MEDIA_ORIGIN}/${storageKey}`,
    file: await signPost(storageKey, type, kind),
    ...(kind === "video" ? { poster: await signPost(videoPoster(storageKey), "image/jpeg", "image") } : {}),
  };
}

export async function deleteMedia(storageKey: string) {
  if (!isManagedMediaKey(storageKey)) throw new Error("Invalid product media key");
  const keys = mediaKindForKey(storageKey) === "video" ? [storageKey, videoPoster(storageKey)] : [storageKey];
  await Promise.all(keys.map((Key) => getClient().send(new DeleteObjectCommand({ Bucket: MEDIA_BUCKET, Key }))));
}
