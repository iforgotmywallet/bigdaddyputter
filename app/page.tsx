import { redirect } from "next/navigation";
import { getSiteSettings } from "@/db/queries/settings";
import { getPreferredLocale } from "@/lib/locale-preference";

export const dynamic = "force-dynamic";

export default async function RootPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const settings = await getSiteSettings();
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(await searchParams)) {
    if (Array.isArray(value)) value.forEach((entry) => query.append(name, entry));
    else if (value !== undefined) query.set(name, value);
  }
  redirect(`/${await getPreferredLocale(settings.defaultLocale)}${query.size ? "?" + query : ""}`);
}
