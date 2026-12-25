/** Domain model. Entities reference each other by stable string IDs. Dates are ISO strings. */

export const SERVICES = [
  "Google Ads",
  "Meta Ads",
  "SEO",
  "Social Media",
  "Email Marketing",
] as const;
export type ServiceType = (typeof SERVICES)[number];

export const CLIENT_STATUSES = ["Onboarding", "Active", "Paused", "Churned"] as const;
export type ClientStatus = (typeof CLIENT_STATUSES)[number];

export const CAMPAIGN_STATUSES = [
  "Planning",
  "Scheduled",
  "Active",
  "Paused",
  "Completed",
] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

export const TASK_STATUSES = ["To do", "In progress", "In review", "Done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const APPROVAL_TYPES = [
  "Creative",
  "Marketing copy",
  "Ad concept",
  "Report",
  "Campaign plan",
] as const;
export type ApprovalType = (typeof APPROVAL_TYPES)[number];

export type ApprovalStatus = "Pending" | "Approved" | "Revisions requested";
export type ReportStatus = "Draft" | "Pending approval" | "Approved" | "Revisions requested";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  status: "Available" | "Busy" | "On leave";
  /** Number of open tasks this person can comfortably carry. */
  capacity: number;
}

export interface Note {
  id: string;
  body: string;
  authorId: string;
  createdAt: string;
}

export interface ClientAsset {
  id: string;
  name: string;
  kind: "Logo" | "Brand guidelines" | "Photography" | "Copy" | "Video";
  addedAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface Client {
  id: string;
  company: string;
  industry: string;
  website: string;
  location: string;
  contact: { name: string; role: string; email: string; phone: string };
  servicePackage: string;
  services: ServiceType[];
  accountManagerId: string | null;
  status: ClientStatus;
  startDate: string;
  monthlyRetainer: number;
  objectives: string[];
  communication: { channel: string; cadence: string };
  notes: Note[];
  assets: ClientAsset[];
  checklist: ChecklistItem[];
}

export interface Campaign {
  id: string;
  clientId: string;
  name: string;
  type: ServiceType;
  platform: string;
  status: CampaignStatus;
  budget: number;
  startDate: string;
  endDate: string;
  assigneeId: string | null;
  objectives: string[];
}

export interface HistoryEntry {
  id: string;
  message: string;
  at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  clientId: string;
  campaignId: string | null;
  assigneeId: string | null;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
  history: HistoryEntry[];
}

export interface Comment {
  id: string;
  author: string;
  body: string;
  at: string;
}

export interface Approval {
  id: string;
  clientId: string;
  campaignId: string | null;
  reportId: string | null;
  title: string;
  type: ApprovalType;
  summary: string;
  submittedAt: string;
  managerId: string | null;
  status: ApprovalStatus;
  comments: Comment[];
  timeline: HistoryEntry[];
}

export interface PerformancePoint {
  date: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
}

export interface Report {
  id: string;
  clientId: string;
  campaignId: string;
  periodDays: number;
  periodStart: string;
  periodEnd: string;
  createdAt: string;
  status: ReportStatus;
  series: PerformancePoint[];
  summary: string;
  highlights: string[];
  concerns: string[];
  nextSteps: string[];
}

export type TriggerType =
  | "client.signed"
  | "onboarding.completed"
  | "campaign.scheduled"
  | "report.generated"
  | "approval.revision_requested"
  | "task.overdue";

export interface Automation {
  id: string;
  name: string;
  trigger: TriggerType;
  triggerLabel: string;
  actions: string[];
  enabled: boolean;
}

export interface AutomationRun {
  id: string;
  automationId: string;
  at: string;
  result: "Success" | "No action needed";
  detail: string;
  manual: boolean;
}

export interface ActivityEvent {
  id: string;
  at: string;
  actor: string;
  message: string;
  clientId: string | null;
  kind: "client" | "campaign" | "task" | "approval" | "report" | "automation" | "billing";
}

export interface Notification {
  id: string;
  at: string;
  title: string;
  href: string;
  category: "onboarding" | "approvals" | "overdue" | "launch";
  read: boolean;
}

export interface OnboardingData {
  company: {
    name: string;
    industry: string;
    website: string;
    location: string;
    contactName: string;
    contactRole: string;
    contactEmail: string;
    contactPhone: string;
  };
  goals: { primary: string[]; successLooksLike: string };
  services: { selected: ServiceType[]; monthlyRetainer: number };
  audience: { description: string; locations: string; ageRange: string; painPoints: string };
  assets: { received: ClientAsset["kind"][]; toneOfVoice: string };
  accounts: { handles: string; adAccountRefs: string; accessConfirmed: boolean };
  campaign: {
    name: string;
    type: ServiceType;
    objective: string;
    budget: number;
    launchDate: string;
  };
  team: { accountManagerId: string };
}

export type OnboardingSection = keyof OnboardingData;

export interface OnboardingBrief {
  generatedAt: string;
  overview: string;
  goals: string[];
  audience: string;
  approach: string[];
  openQuestions: string[];
}

export interface Onboarding {
  clientId: string;
  /** Zero-based wizard step the user last saw. */
  step: number;
  data: OnboardingData;
  completedSections: OnboardingSection[];
  brief: OnboardingBrief | null;
  completedAt: string | null;
  updatedAt: string;
}

export interface Settings {
  agency: { name: string; website: string; city: string; contactEmail: string };
  /** Absent in state saved before regions existed; treated as "us". */
  region?: "us" | "uk" | "eu";
  services: ServiceType[];
  workflow: { taskLeadDays: number; defaultPriority: Priority };
  notifications: Record<Notification["category"], boolean>;
  assistant: { detail: "Concise" | "Detailed"; includeRecommendations: boolean };
}

export type InvoiceStatus = "Draft" | "Sent" | "Paid";

/** A simulated invoice. Nothing is sent and no money moves. */
export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  kind: "Retainer" | "Extra work";
  description: string;
  amount: number;
  status: InvoiceStatus;
  issuedOn: string;
  dueOn: string;
  paidOn: string | null;
  remindedAt: string | null;
}

export type ExtraWorkStatus = "Awaiting client" | "Approved" | "Declined";

/** Work outside the retainer that the client has to agree to before it is billed. */
export interface ExtraWork {
  id: string;
  clientId: string;
  title: string;
  amount: number;
  status: ExtraWorkStatus;
  createdAt: string;
  invoiceId: string | null;
}

export interface AppState {
  version: number;
  currentUserId: string;
  settings: Settings;
  team: TeamMember[];
  clients: Client[];
  campaigns: Campaign[];
  tasks: Task[];
  onboardings: Onboarding[];
  approvals: Approval[];
  reports: Report[];
  invoices: Invoice[];
  extras: ExtraWork[];
  automations: Automation[];
  runs: AutomationRun[];
  activity: ActivityEvent[];
  notifications: Notification[];
}
