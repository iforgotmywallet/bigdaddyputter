export const CLOUDINARY_PRODUCT_FOLDER = "bigdaddyputter/products";

const PRODUCT_VIDEO_FOLDER = `${CLOUDINARY_PRODUCT_FOLDER}/videos`;
// Phones often record HEVC. The upload asks Cloudinary to prepare these versions.
const WEB_VIDEO = "c_limit,q_auto,vc_h264,w_1280";
const VIDEO_POSTER = "c_limit,q_auto,so_0,w_1600";
export const VIDEO_EAGER_VERSIONS = `${WEB_VIDEO}/mp4|${VIDEO_POSTER}/jpg`;

export type MediaKind = "image" | "video";

export interface AdminImageInput {
  src: string;
  storageKey?: string | null;
  width?: number | null;
  height?: number | null;
}

export function mediaKindForKey(storageKey: string): MediaKind {
  return storageKey.startsWith(`${PRODUCT_VIDEO_FOLDER}/`) ? "video" : "image";
}

export function productMediaKey(kind: MediaKind, id: string) {
  return `${kind === "video" ? PRODUCT_VIDEO_FOLDER : CLOUDINARY_PRODUCT_FOLDER}/${id}`;
}

export function isVideoSource(src: string) {
  return isCloudinaryDeliveryUrl(src, undefined, "video");
}

function videoVersion(src: string, transformation: string, extension: string) {
  return src.replace("/video/upload/", `/video/upload/${transformation}/`).replace(/\.[a-z0-9]+$/i, `.${extension}`);
}

export const webVideoSource = (src: string) => videoVersion(src, WEB_VIDEO, "mp4");
export const videoPoster = (src: string) => videoVersion(src, VIDEO_POSTER, "jpg");
/** A still picture for places that cannot play video, such as catalogue cards. */
export const stillSource = (src: string) => isVideoSource(src) ? videoPoster(src) : src;

export function isCloudinaryDeliveryUrl(src: string, cloudName?: string, kind: MediaKind = "image") {
  try {
    const url = new URL(src);
    const segments = url.pathname.split("/").filter(Boolean);
    return url.protocol === "https:"
      && url.hostname === "res.cloudinary.com"
      && (!cloudName || segments[0] === cloudName)
      && segments[1] === kind
      && segments[2] === "upload";
  } catch {
    return false;
  }
}

export function isManagedCloudinaryKey(value: string) {
  return value.startsWith(`${CLOUDINARY_PRODUCT_FOLDER}/`)
    && !value.includes("..")
    && !value.includes("\\");
}

export function isApprovedImageSource(src: string, cloudName?: string) {
  if (src.startsWith("/images/") && !src.includes("..") && !src.includes("\\")) return true;
  if (src.startsWith("https://picsum.photos/") || src.startsWith("https://fastly.picsum.photos/")) return true;
  return isCloudinaryDeliveryUrl(src, cloudName) || isCloudinaryDeliveryUrl(src, cloudName, "video");
}
