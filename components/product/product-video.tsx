import { videoPoster, webVideoSource } from "@/lib/images/paths";

/** Plays the browser-friendly version and falls back to the uploaded file. */
export function ProductVideo({ src, label }: { src: string; label?: string }) {
  return <video key={src} controls playsInline preload="none" poster={videoPoster(src)} aria-label={label}>
    <source src={webVideoSource(src)} type="video/mp4" />
    <source src={src} />
  </video>;
}
