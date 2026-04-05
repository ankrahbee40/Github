"use client";

import { Hero } from "@/components/landing/hero";
import { SerpSection } from "@/components/landing/serp-section";
import { ComparisonSection } from "@/components/landing/comparison-section";
import { ModulePreview } from "@/components/landing/module-preview";
import { CTASection } from "@/components/landing/cta-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <SerpSection />
      <ComparisonSection />
      <ModulePreview />
      <CTASection />
    </>
  );
}
