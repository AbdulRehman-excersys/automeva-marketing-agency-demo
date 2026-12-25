import { formatDate, formatMoney } from "@/lib/format";
import { nowIso, type Ctx } from "../context";
import type {
  AppState,
  Onboarding,
  OnboardingBrief,
  OnboardingData,
  OnboardingSection,
} from "../types";
import { emit, startOnboarding } from "./automations";
import { draftRetainer } from "./billing";
import { addActivity, updateById } from "./log";
import { planTasks } from "./tasks";

export const ONBOARDING_STEPS = [
  { id: "company", title: "Company", hint: "Who they are" },
  { id: "goals", title: "Business goals", hint: "What success means" },
  { id: "services", title: "Services", hint: "What we deliver" },
  { id: "audience", title: "Audience", hint: "Who we reach" },
  { id: "assets", title: "Brand assets", hint: "What we have" },
  { id: "accounts", title: "Accounts", hint: "Demo placeholders" },
  { id: "campaign", title: "Campaign objectives", hint: "First campaign" },
  { id: "team", title: "Account manager", hint: "Who owns it" },
  { id: "brief", title: "AI brief", hint: "Simulated summary" },
  { id: "tasks", title: "Initial tasks", hint: "Review and finish" },
] as const;

export const SECTION_STEPS: OnboardingSection[] = [
  "company",
  "goals",
  "services",
  "audience",
  "assets",
  "accounts",
  "campaign",
  "team",
];

export function progressOf(onboarding: Onboarding | undefined): number {
  if (!onboarding) return 0;
  if (onboarding.completedAt) return 100;
  const done = onboarding.completedSections.length + (onboarding.brief ? 1 : 0);
  return Math.round((done / ONBOARDING_STEPS.length) * 100);
}

function patchOnboarding(
  state: AppState,
  clientId: string,
  update: (item: Onboarding) => Onboarding,
): AppState {
  return {
    ...state,
    onboardings: state.onboardings.map((item) =>
      item.clientId === clientId ? update(item) : item,
    ),
  };
}

/** Saves partial answers without marking the section complete (autosave). */
export function saveDraft<K extends OnboardingSection>(
  state: AppState,
  ctx: Ctx,
  clientId: string,
  section: K,
  value: OnboardingData[K],
  step: number,
): AppState {
  return patchOnboarding(state, clientId, (item) => ({
    ...item,
    step,
    updatedAt: nowIso(ctx),
    data: { ...item.data, [section]: value },
  }));
}

export function completeSection<K extends OnboardingSection>(
  state: AppState,
  ctx: Ctx,
  clientId: string,
  section: K,
  value: OnboardingData[K],
): AppState {
  const step = SECTION_STEPS.indexOf(section) + 1;
  let next = patchOnboarding(state, clientId, (item) => ({
    ...item,
    step,
    updatedAt: nowIso(ctx),
    data: { ...item.data, [section]: value },
    // An edited answer makes an earlier brief stale.
    brief: JSON.stringify(item.data[section]) === JSON.stringify(value) ? item.brief : null,
    completedSections: item.completedSections.includes(section)
      ? item.completedSections
      : [...item.completedSections, section],
  }));
  next = syncChecklist(next, clientId);
  return next;
}

export function setStep(state: AppState, clientId: string, step: number): AppState {
  return patchOnboarding(state, clientId, (item) => ({ ...item, step }));
}

function syncChecklist(state: AppState, clientId: string): AppState {
  const onboarding = state.onboardings.find((item) => item.clientId === clientId);
  if (!onboarding) return state;
  const done = new Set<number>(
    onboarding.completedSections.map((section) => SECTION_STEPS.indexOf(section)),
  );
  if (onboarding.brief) done.add(8);
  if (onboarding.completedAt && state.tasks.some((task) => task.clientId === clientId)) done.add(9);
  return {
    ...state,
    clients: updateById(state.clients, clientId, (client) => ({
      ...client,
      checklist: client.checklist.map((item, index) => ({ ...item, done: done.has(index) })),
    })),
  };
}

export function composeBrief(state: AppState, ctx: Ctx, data: OnboardingData): OnboardingBrief {
  const detailed = state.settings.assistant.detail === "Detailed";
  const overview = `${data.company.name} is a ${data.company.industry.toLowerCase()} business based in ${data.company.location}. They have engaged ${state.settings.agency.name} for ${data.services.selected.join(", ")} on a ${formatMoney(data.services.monthlyRetainer)} monthly retainer.${detailed ? ` Their definition of success: ${data.goals.successLooksLike}` : ""}`;
  const questions = [
    ...(data.accounts.accessConfirmed
      ? []
      : ["Platform access has not been confirmed. Who can grant it, and by when?"]),
    ...(data.assets.received.includes("Brand guidelines")
      ? []
      : ["No brand guidelines received. Is there a style reference we can use?"]),
    ...(data.assets.received.includes("Logo") ? [] : ["Please send vector logo files."]),
    "Who gives final approval on creative and copy, and what turnaround can we expect?",
  ];
  return {
    generatedAt: nowIso(ctx),
    overview,
    goals: data.goals.primary,
    audience: `${data.audience.description} Ages ${data.audience.ageRange}, focused on ${data.audience.locations}. Main pain points: ${data.audience.painPoints}`,
    approach: [
      `Lead with ${data.campaign.type}: “${data.campaign.name}”, targeting launch on ${formatDate(data.campaign.launchDate)}.`,
      `Primary objective: ${data.campaign.objective}`,
      `Planned monthly media budget of ${formatMoney(data.campaign.budget)}.`,
      `Voice: ${data.assets.toneOfVoice}`,
    ],
    openQuestions: questions,
  };
}

export function generateBrief(state: AppState, ctx: Ctx, clientId: string): AppState {
  const onboarding = state.onboardings.find((item) => item.clientId === clientId);
  if (
    !onboarding ||
    !SECTION_STEPS.every((section) => onboarding.completedSections.includes(section))
  )
    return state;
  const brief = composeBrief(state, ctx, onboarding.data);
  const next = patchOnboarding(state, clientId, (item) => ({ ...item, brief, step: 8 }));
  return syncChecklist(
    addActivity(next, ctx, {
      kind: "client",
      clientId,
      message: `generated the onboarding brief for ${onboarding.data.company.name}`,
    }),
    clientId,
  );
}

/** Turns the answers into a client workspace and first campaign, then hands off to automation. */
export function completeOnboarding(
  state: AppState,
  ctx: Ctx,
  clientId: string,
): { state: AppState; campaignId: string | null } {
  const onboarding = state.onboardings.find((item) => item.clientId === clientId);
  if (!onboarding?.brief || onboarding.completedAt) return { state, campaignId: null };
  const { data } = onboarding;
  const campaignId = ctx.id("cmp");
  const launch = new Date(`${data.campaign.launchDate}T12:00:00`);
  launch.setDate(launch.getDate() + 90);

  let next: AppState = {
    ...state,
    campaigns: [
      {
        id: campaignId,
        clientId,
        name: data.campaign.name,
        type: data.campaign.type,
        platform:
          data.campaign.type === "Meta Ads"
            ? "Facebook & Instagram"
            : data.campaign.type === "Social Media"
              ? "Instagram & LinkedIn"
              : data.campaign.type === "SEO"
                ? "Organic search"
                : data.campaign.type === "Google Ads"
                  ? "Search & Performance Max"
                  : "Email",
        status: "Planning",
        budget: data.campaign.budget,
        startDate: data.campaign.launchDate,
        endDate: launch.toISOString().slice(0, 10),
        assigneeId: data.team.accountManagerId,
        objectives: [data.campaign.objective],
      },
      ...state.campaigns,
    ],
    clients: updateById(state.clients, clientId, (client) => ({
      ...client,
      company: data.company.name,
      industry: data.company.industry,
      website: data.company.website,
      location: data.company.location,
      contact: {
        name: data.company.contactName,
        role: data.company.contactRole,
        email: data.company.contactEmail,
        phone: data.company.contactPhone,
      },
      services: data.services.selected,
      monthlyRetainer: data.services.monthlyRetainer,
      accountManagerId: data.team.accountManagerId,
      objectives: data.goals.primary,
      status: "Active",
      assets: data.assets.received.map((kind) => ({
        id: ctx.id("ast"),
        kind,
        name: `${data.company.name} ${kind.toLowerCase()}`,
        addedAt: nowIso(ctx),
      })),
    })),
  };
  next = patchOnboarding(next, clientId, (item) => ({
    ...item,
    completedAt: nowIso(ctx),
    step: 9,
  }));
  next = addActivity(next, ctx, {
    kind: "client",
    clientId,
    message: `completed onboarding for ${data.company.name}`,
  });
  next = draftRetainer(next, ctx, clientId);
  next = emit(next, ctx, { type: "onboarding.completed", campaignId });
  return { state: syncChecklist(next, clientId), campaignId };
}

/** Manual fallback for when the task automation is switched off. */
export function createPlannedTasks(state: AppState, ctx: Ctx, campaignId: string): AppState {
  const campaign = state.campaigns.find((item) => item.id === campaignId);
  if (!campaign || state.tasks.some((task) => task.campaignId === campaignId)) return state;
  const next = { ...state, tasks: [...planTasks(state, ctx, campaign), ...state.tasks] };
  return syncChecklist(
    addActivity(next, ctx, {
      kind: "task",
      clientId: campaign.clientId,
      message: `created initial tasks for ${campaign.name}`,
    }),
    campaign.clientId,
  );
}

export { startOnboarding };
