import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

export default async function CompanySettingsPage() {
  const locale = await getLocale();
  redirect(`/${locale}/company/settings/profile`);
}
