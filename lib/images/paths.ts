export const PRODUCT_FOLDER = "bigdaddyputter/products";
const PRODUCT_VIDEO_FOLDER = `${PRODUCT_FOLDER}/videos`;

export type MediaKind = "image" | "video";

export const MEDIA_TYPES = {
  "image/jpeg": { kind: "image", extension: "jpg" },
  "image/png": { kind: "image", extension: "png" },
  "image/webp": { kind: "image", extension: "webp" },
  "video/mp4": { kind: "video", extension: "mp4" },
  "video/quicktime": { kind: "video", extension: "mov" },
  "video/webm": { kind: "video", extension: "webm" },
} as const satisfies Record<string, { kind: MediaKind; extension: string }>;

export type MediaType = keyof typeof MEDIA_TYPES;
export const mediaTypes = Object.keys(MEDIA_TYPES) as [MediaType, ...MediaType[]];
export const isMediaType = (type: string): type is MediaType => Object.hasOwn(MEDIA_TYPES, type);

export const MAX_FILE_BYTES: Record<MediaKind, number> = { image: 12 * 1024 * 1024, video: 100 * 1024 * 1024 };

export interface AdminImageInput {
  src: string;
  storageKey?: string | null;
  width?: number | null;
  height?: number | null;
}

/** The storage key is the full S3 object key, including the extension. */
export function productMediaKey(type: MediaType, id: string) {
  const { kind, extension } = MEDIA_TYPES[type];
  return `${kind === "video" ? PRODUCT_VIDEO_FOLDER : PRODUCT_FOLDER}/${id}.${extension}`;
}

export function mediaKindForKey(storageKey: string): MediaKind {
  return storageKey.startsWith(`${PRODUCT_VIDEO_FOLDER}/`) ? "video" : "image";
}

export function isManagedMediaKey(value: string) {
  return value.startsWith(`${PRODUCT_FOLDER}/`)
    && /^(videos\/)?[\w-]+\.[a-z0-9]+$/i.test(value.slice(PRODUCT_FOLDER.length + 1));
}

export function isVideoSource(src: string) {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && mediaKindForKey(url.pathname.slice(1)) === "video";
  } catch {
    return false;
  }
}

/** Each video is stored with a poster image: same key (or URL), .jpg extension. */
export const videoPoster = (video: string) => video.replace(/\.[a-z0-9]+$/i, ".jpg");
/** A still picture for places that cannot play video, such as catalogue cards. */
export const stillSource = (src: string) => isVideoSource(src) ? videoPoster(src) : src;

export function isApprovedImageSource(src: string, mediaOrigin: string) {
  if (src.startsWith("/images/") && !src.includes("..") && !src.includes("\\")) return true;
  if (src.startsWith("https://picsum.photos/") || src.startsWith("https://fastly.picsum.photos/")) return true;
  return src.startsWith(`${mediaOrigin}/`) && isManagedMediaKey(src.slice(mediaOrigin.length + 1));
}
