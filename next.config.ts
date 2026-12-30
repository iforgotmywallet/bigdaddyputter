import type { NextConfig } from "next";
import { MEDIA_ORIGIN } from "./lib/images/bucket";
import { PRODUCT_FOLDER } from "./lib/images/paths";
import { locales } from "./lib/types";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `img-src 'self' data: blob: https://picsum.photos https://fastly.picsum.photos ${MEDIA_ORIGIN}`,
      `media-src 'self' blob: ${MEDIA_ORIGIN}`,
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "font-src 'self' data:",
      `connect-src 'self' ${MEDIA_ORIGIN}`,
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
      new URL(`${MEDIA_ORIGIN}/${PRODUCT_FOLDER}/**`),
    ],
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [{ source: `/:locale(${locales.join("|")})/archive`, destination: "/:locale/showcase", permanent: true }];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
