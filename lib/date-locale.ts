import { fr, enUS } from "date-fns/locale";
import type { Locale } from "date-fns";

export function getDateLocale(locale: string): Locale {
  return locale === "fr" ? fr : enUS;
}
