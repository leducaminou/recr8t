import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

export default async function DashboardRedirect() {
  const session = await getServerSession(authOptions);
  const locale = await getLocale();

  if (!session) redirect(`/${locale}/login`);

  switch (session.user.role) {
    case "CANDIDATE":
      redirect(`/${locale}/candidate/dashboard`);
    case "COMPANY_MEMBER":
      redirect(`/${locale}/company/dashboard`);
    case "ADMIN":
    case "SUPER_ADMIN":
      redirect(`/${locale}/admin/dashboard`);
    default:
      redirect(`/${locale}/login`);
  }
}
