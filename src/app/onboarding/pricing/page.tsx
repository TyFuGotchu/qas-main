import type { Metadata } from "next";
import { ChooseTierForm } from "@/components/onboarding/ChooseTierForm";
import { privatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = privatePageMetadata({
  title: "Choose a plan | Quicksilver",
  description: "Choose a Quicksilver plan during signup.",
  path: "/onboarding/pricing",
});

export default function OnboardingPricingPage() {
  return <ChooseTierForm />;
}