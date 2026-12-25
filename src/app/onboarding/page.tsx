import type { Metadata } from "next";
import { OnboardingList } from "@/features/onboarding/onboarding-list";

export const metadata: Metadata = { title: "AI Onboarding" };

export default function Page() {
  return <OnboardingList />;
}
