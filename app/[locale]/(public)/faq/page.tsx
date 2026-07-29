import { getLocale } from "next-intl/server";
import { FaqSection } from "@/components/landing/faq-section";

export default async function FaqPage() {
  const locale = await getLocale();

  return (
    <main className="bg-background min-h-screen pt-8">
      <FaqSection locale={locale} />
    </main>
  );
}
