/** Fictional example answers so a presenter can move through onboarding quickly. */
import type { OnboardingData, OnboardingSection, ServiceType } from "../types";

/** The storyline client a presenter signs during the demo. */
export function sampleClient(offered: ServiceType[]) {
  const services: ServiceType[] = ["Meta Ads", "Social Media", "Email Marketing"];
  return {
    company: "Solstice Skin Co.",
    industry: "Beauty & Skincare",
    location: "Austin, TX, USA",
    contactName: "Amira Haddou",
    contactEmail: "amira@solsticeskin.example",
    services: services.filter((service) => offered.includes(service)),
    monthlyRetainer: 7500,
  };
}

export function sampleAnswers<K extends OnboardingSection>(
  section: K,
  current: OnboardingData,
): OnboardingData[K] {
  const { name: company, contactName } = current.company;
  const slug = company.toLowerCase().replace(/[^a-z0-9]/g, "");
  const samples: OnboardingData = {
    company: {
      ...current.company,
      contactPhone:
        current.company.contactPhone === "Not provided"
          ? "+00 000 000 214"
          : current.company.contactPhone,
    },
    goals: {
      primary: ["Grow online sales", "Build brand awareness"],
      successLooksLike: `${contactName} wants a steady, measurable flow of new customers and a clear monthly view of what is working.`,
    },
    services: {
      ...current.services,
      selected: current.services.selected.length
        ? current.services.selected
        : ["Meta Ads", "Social Media"],
    },
    audience: {
      description: `Digitally active customers who compare options carefully before choosing a brand.`,
      locations: current.company.location,
      ageRange: "25-44",
      painPoints: "Too much choice, unclear differences between brands, and limited time.",
    },
    assets: {
      received: ["Logo", "Brand guidelines", "Photography"],
      toneOfVoice: "Warm, plain-spoken and evidence-led",
    },
    accounts: {
      handles: `@${slug} on Instagram and LinkedIn (placeholder)`,
      adAccountRefs: "DEMO-ADS-0000 (placeholder, not connected)",
      accessConfirmed: false,
    },
    campaign: {
      ...current.campaign,
      name: `${company.split(" ")[0]} Launch Campaign`,
      objective: "Generate first-purchase conversions from new audiences within the first 90 days.",
      budget: current.campaign.budget || 3000,
    },
    team: { accountManagerId: current.team.accountManagerId || "tm_priya" },
  };
  return samples[section];
}

/** The out-of-scope request used by the guided demo. */
export const sampleExtraWork = () => ({ title: "Extra landing page for the launch", amount: 850 });
