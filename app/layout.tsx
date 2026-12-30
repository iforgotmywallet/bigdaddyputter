import type { Metadata } from "next";
import "@/app/globals.css";
import { SiteDocument } from "@/components/layout/site-document";
import { BRAND_NAME, SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: BRAND_NAME, template: `%s | ${BRAND_NAME}` },
  description: "ScottyGoldenBell is a Hong Kong collector's private collection of putters, headcovers, golf bags, and accessories.",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteDocument>{children}</SiteDocument>;
}
