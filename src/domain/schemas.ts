import { z } from "zod";
import { APPROVAL_TYPES, CAMPAIGN_STATUSES, PRIORITIES, SERVICES, TASK_STATUSES } from "./types";

const required = (label: string, min = 2) => z.string().trim().min(min, `${label} is required`);
const email = z.email("Enter a valid email address");
const amount = (label: string, min: number) =>
  z
    .number({ error: `${label} is required` })
    .min(min, `${label} must be at least ${min}`)
    .max(1_000_000, `${label} looks too large`);
const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date");

export const newClientSchema = z.object({
  company: required("Company name"),
  industry: required("Industry"),
  location: required("Location"),
  contactName: required("Contact name"),
  contactEmail: email,
  services: z.array(z.enum(SERVICES)).min(1, "Select at least one service"),
  monthlyRetainer: amount("Monthly retainer", 500),
});

export const campaignSchema = z
  .object({
    name: required("Campaign name", 3),
    clientId: required("Client", 1),
    type: z.enum(SERVICES),
    platform: required("Platform"),
    status: z.enum(CAMPAIGN_STATUSES),
    budget: amount("Monthly budget", 100),
    startDate: dateKey,
    endDate: dateKey,
    assigneeId: z.string(),
    objective: required("Objective", 10),
  })
  .refine((value) => value.endDate >= value.startDate, {
    path: ["endDate"],
    message: "End date must be after the start date",
  });

export const taskSchema = z.object({
  title: required("Title", 3),
  description: z.string().trim(),
  clientId: required("Client", 1),
  campaignId: z.string(),
  assigneeId: z.string(),
  priority: z.enum(PRIORITIES),
  status: z.enum(TASK_STATUSES),
  dueDate: dateKey,
});

export const approvalSchema = z.object({
  clientId: required("Client", 1),
  campaignId: z.string(),
  title: required("Item title", 3),
  type: z.enum(APPROVAL_TYPES),
  summary: required("Summary", 10),
});

export const teamMemberSchema = z.object({
  name: required("Name"),
  role: required("Role"),
  email,
  capacity: amount("Task capacity", 1),
});

export const agencySchema = z.object({
  name: required("Agency name"),
  website: required("Website"),
  city: required("City"),
  contactEmail: email,
});

export const onboardingSchemas = {
  company: z.object({
    name: required("Company name"),
    industry: required("Industry"),
    website: required("Website", 4),
    location: required("Location"),
    contactName: required("Contact name"),
    contactRole: required("Contact role"),
    contactEmail: email,
    contactPhone: z.string().trim(),
  }),
  goals: z.object({
    primary: z.array(z.string()).min(1, "Pick at least one goal"),
    successLooksLike: required("Definition of success", 15),
  }),
  services: z.object({
    selected: z.array(z.enum(SERVICES)).min(1, "Select at least one service"),
    monthlyRetainer: amount("Monthly retainer", 500),
  }),
  audience: z.object({
    description: required("Audience description", 15),
    locations: required("Target locations"),
    ageRange: required("Age range"),
    painPoints: required("Pain points", 10),
  }),
  assets: z.object({
    received: z
      .array(z.enum(["Logo", "Brand guidelines", "Photography", "Copy", "Video"]))
      .min(1, "Mark at least one asset"),
    toneOfVoice: required("Tone of voice", 5),
  }),
  accounts: z.object({
    handles: required("Social handles"),
    adAccountRefs: z.string().trim(),
    accessConfirmed: z.boolean(),
  }),
  campaign: z.object({
    name: required("Campaign name", 3),
    type: z.enum(SERVICES),
    objective: required("Objective", 15),
    budget: amount("Monthly budget", 100),
    launchDate: dateKey,
  }),
  team: z.object({ accountManagerId: required("Account manager", 1) }),
};
