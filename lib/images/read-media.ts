const POSTER_MAX_WIDTH = 1600;
const VIDEO_TIMEOUT_MS = 30_000;

export interface MediaDetails {
  width: number;
  height: number;
  poster?: Blob;
}

/** Reads the display size in the browser, plus a still frame for videos. Rejects files it cannot decode. */
export async function readMedia(file: File): Promise<MediaDetails> {
  if (file.type.startsWith("video/")) return readVideo(file);
  const bitmap = await createImageBitmap(file);
  const details = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return details;
}

async function readVideo(file: File): Promise<MediaDetails> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Video timed out")), VIDEO_TIMEOUT_MS);
      // Seeking makes Safari decode a frame, which loading alone does not.
      video.onloadedmetadata = () => { video.currentTime = Math.min(0.1, video.duration / 2 || 0.1); };
      video.onseeked = () => { clearTimeout(timeout); resolve(); };
      video.onerror = () => { clearTimeout(timeout); reject(new Error("Video cannot be decoded")); };
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.src = url;
    });
    const { videoWidth: width, videoHeight: height } = video;
    if (!width || !height) throw new Error("Video has no picture");
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, POSTER_MAX_WIDTH / width);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const poster = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!poster) throw new Error("Could not create a poster");
    return { width, height, poster };
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}
