import { DirectionsSection } from "./directions-section";
import { FinalCta } from "./final-cta";
import { Hero } from "./hero";
import { HowItWorks } from "./how-it-works";
import { LanguagesSection } from "./languages-section";
import { StatsSection } from "./stats-section";
import { Testimonials } from "./testimonials";

export function LandingPage() {
  return (
    <main>
      <Hero />
      <LanguagesSection />
      <DirectionsSection />
      <HowItWorks />
      <StatsSection />
      <Testimonials />
      <FinalCta />
    </main>
  );
}
