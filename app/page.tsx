import { HeaderSection } from "@/components/home/header-section";
import { HeroSection } from "@/components/home/hero-section";
import { FeatureSection } from "@/components/home/feature-section";
import { IntegrationsSection } from "@/components/home/integrations-section";
import { BlogsSection } from "@/components/home/blogs-section";
import { CTASection } from "@/components/home/cta-section";
import { LogoCloudSection } from "@/components/home/logo-cloud-section";
import { PricingSection } from "@/components/home/pricing-section";
import { ContactSection } from "@/components/home/contact-section";
import { FooterSection } from "@/components/home/footer-section";

export default function Page() {
  return (
    <>
      <HeaderSection />
      <HeroSection />
      <FeatureSection />
      <IntegrationsSection />
      <BlogsSection />
      <CTASection />
      <LogoCloudSection />
      <PricingSection />
      <ContactSection />
      <FooterSection />
    </>
  );
}
