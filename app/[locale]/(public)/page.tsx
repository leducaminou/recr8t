import { getLocale } from "next-intl/server";
import { HeroSection } from "@/components/landing/hero-section";
import { StatsSection } from "@/components/landing/stats-section";
import { CategoriesSection } from "@/components/landing/categories-section";
import { PopularJobsSection } from "@/components/landing/popular-jobs-section";
import { FeaturedJobsSection } from "@/components/landing/featured-jobs-section";
import { CompaniesSection } from "@/components/landing/companies-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { WhyChooseUsSection } from "@/components/landing/why-choose-us-section";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { FaqSection } from "@/components/landing/faq-section";
import { CtaSection } from "@/components/landing/cta-section";

export default async function HomePage() {
  const locale = await getLocale();

  return (
    <main>
      <HeroSection locale={locale} />
      <StatsSection />
      <CategoriesSection />
      <PopularJobsSection />
      <FeaturedJobsSection />
      <CompaniesSection />
      <HowItWorksSection />
      <WhyChooseUsSection />
      <TestimonialsSection />
      <FaqSection locale={locale} />
      <CtaSection />
    </main>
  );
}
