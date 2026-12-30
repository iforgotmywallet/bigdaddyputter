import { getMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function NewArrivalTag({ locale }: { locale: Locale }) {
  return <span className="new-arrival-tag">{getMessages(locale).ui.newArrival}</span>;
}
