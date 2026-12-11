import type { Metadata } from "next";
import { TraderProfileForm } from "@/components/onboarding/TraderProfileForm";
import { privatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = privatePageMetadata({
  title: "Trader profile | Quicksilver",
  description: "Finish your Quicksilver trader profile.",
  path: "/onboarding/profile",
});

export default function OnboardingProfilePage() {
  return <TraderProfileForm mode="onboarding" />;
}