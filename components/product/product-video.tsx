import { videoPoster } from "@/lib/images/paths";

export function ProductVideo({ src, label }: { src: string; label?: string }) {
  return <video key={src} src={src} controls playsInline preload="none" poster={videoPoster(src)} aria-label={label} />;
}
