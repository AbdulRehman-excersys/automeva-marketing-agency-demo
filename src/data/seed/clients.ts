import { buildChecklist } from "@/domain/logic/clients";
import type { Client, ClientStatus, ServiceType } from "@/domain/types";

type Day = (offset: number) => string;
type Ago = (hours: number) => string;

interface Row {
  key: string;
  company: string;
  industry: string;
  location: string;
  contact: string;
  role: string;
  services: ServiceType[];
  manager: string;
  status: ClientStatus;
  start: number;
  retainer: number;
  checklist: number;
  objectives: string[];
  channel: string;
  cadence: string;
  note: string;
}

const rows: Row[] = [
  {
    key: "harbour",
    company: "Harbourline Logistics",
    industry: "B2B Logistics",
    location: "Rotterdam, Netherlands",
    contact: "Joris van Dijk",
    role: "Head of Marketing",
    services: ["Google Ads", "SEO"],
    manager: "tm_priya",
    status: "Active",
    start: -240,
    retainer: 8500,
    checklist: 10,
    objectives: ["Grow qualified quote requests", "Rank for freight corridor terms"],
    channel: "Email",
    cadence: "Fortnightly call",
    note: "Joris prefers reports with a one-page summary up front.",
  },
  {
    key: "verde",
    company: "Verde Kitchen Co.",
    industry: "Food & Beverage",
    location: "Austin, USA",
    contact: "Camila Torres",
    role: "Brand Director",
    services: ["Meta Ads", "Social Media", "Email Marketing"],
    manager: "tm_priya",
    status: "Active",
    start: -180,
    retainer: 7200,
    checklist: 10,
    objectives: ["Increase online orders", "Grow the email list"],
    channel: "Slack Connect",
    cadence: "Weekly check-in",
    note: "Seasonal menu launches need creative two weeks ahead.",
  },
  {
    key: "atlas",
    company: "Atlas Peak Fitness",
    industry: "Health & Fitness",
    location: "Manchester, UK",
    contact: "Sam Ellison",
    role: "Founder",
    services: ["Meta Ads", "Social Media"],
    manager: "tm_tom",
    status: "Active",
    start: -96,
    retainer: 4200,
    checklist: 10,
    objectives: ["Fill January membership drive"],
    channel: "WhatsApp",
    cadence: "Weekly check-in",
    note: "Sam approves creative personally; allow two working days.",
  },
  {
    key: "meridian",
    company: "Meridian Dental Group",
    industry: "Healthcare",
    location: "Dubai, UAE",
    contact: "Dr. Layla Mansour",
    role: "Managing Partner",
    services: ["Google Ads", "Social Media"],
    manager: "tm_daniel",
    status: "Active",
    start: -150,
    retainer: 6000,
    checklist: 10,
    objectives: ["More consultation bookings across three clinics"],
    channel: "Email",
    cadence: "Monthly review",
    note: "All medical claims need clinical sign-off before publishing.",
  },
  {
    key: "fernway",
    company: "Fernway Travel",
    industry: "Travel",
    location: "Lisbon, Portugal",
    contact: "Inês Carvalho",
    role: "Marketing Manager",
    services: ["SEO", "Email Marketing"],
    manager: "tm_lena",
    status: "Active",
    start: -320,
    retainer: 3800,
    checklist: 10,
    objectives: ["Organic growth for small-group tours"],
    channel: "Email",
    cadence: "Monthly review",
    note: "Peak booking window starts in January.",
  },
  {
    key: "kestrel",
    company: "Kestrel Home",
    industry: "Retail",
    location: "Bristol, UK",
    contact: "Hannah Price",
    role: "E-commerce Lead",
    services: ["Google Ads", "Meta Ads"],
    manager: "tm_tom",
    status: "Paused",
    start: -210,
    retainer: 5400,
    checklist: 10,
    objectives: ["Improve return on ad spend"],
    channel: "Email",
    cadence: "Fortnightly call",
    note: "Paused while their warehouse system is replaced.",
  },
  {
    key: "brightwell",
    company: "Brightwell Legal",
    industry: "Professional Services",
    location: "New York, USA",
    contact: "Marcus Bell",
    role: "Partner",
    services: ["SEO", "Google Ads"],
    manager: "tm_daniel",
    status: "Onboarding",
    start: -4,
    retainer: 6800,
    checklist: 3,
    objectives: [],
    channel: "Email",
    cadence: "Fortnightly call",
    note: "Waiting on brand guidelines from their designer.",
  },
  {
    key: "cobalt",
    company: "Cobalt Cycles",
    industry: "Retail",
    location: "Berlin, Germany",
    contact: "Felix Braun",
    role: "Co-founder",
    services: ["Social Media", "Email Marketing"],
    manager: "tm_priya",
    status: "Active",
    start: -60,
    retainer: 3500,
    checklist: 10,
    objectives: ["Build awareness for the new e-bike range"],
    channel: "Slack Connect",
    cadence: "Weekly check-in",
    note: "Keep German and English copy variants in sync.",
  },
];

/** Numbers from ranges reserved for fiction; elsewhere no such range exists. */
function fictionalPhone(location: string, index: number) {
  if (location.endsWith("UK")) return `+44 20 7946 0${String(100 + index)}`;
  if (location.endsWith("USA")) return `+1 202 555 0${String(100 + index)}`;
  return "Not provided";
}

export function buildClients(day: Day, ago: Ago): Client[] {
  return rows.map((row, index) => {
    const slug = row.company.toLowerCase().replace(/[^a-z]+/g, "");
    return {
      id: `cli_${row.key}`,
      company: row.company,
      industry: row.industry,
      website: `www.${slug}.example`,
      location: row.location,
      contact: {
        name: row.contact,
        role: row.role,
        email: `${
          row.contact
            .split(" ")[0]!
            .toLowerCase()
            .replace(/[^a-z]/g, "") || "hello"
        }@${slug}.example`,
        phone: fictionalPhone(row.location, index),
      },
      servicePackage: row.services.length > 2 ? "Growth retainer" : "Core retainer",
      services: row.services,
      accountManagerId: row.manager,
      status: row.status,
      startDate: day(row.start),
      monthlyRetainer: row.retainer,
      objectives: row.objectives,
      communication: { channel: row.channel, cadence: row.cadence },
      notes: [
        {
          id: `note_${row.key}`,
          body: row.note,
          authorId: row.manager,
          createdAt: ago(30 + index * 26),
        },
      ],
      assets:
        row.status === "Onboarding"
          ? []
          : [
              {
                id: `ast_${row.key}_logo`,
                name: `${row.company} logo pack`,
                kind: "Logo",
                addedAt: ago(24 * 40),
              },
              {
                id: `ast_${row.key}_brand`,
                name: "Brand guidelines",
                kind: "Brand guidelines",
                addedAt: ago(24 * 38),
              },
              {
                id: `ast_${row.key}_photo`,
                name: "Product photography",
                kind: "Photography",
                addedAt: ago(24 * 12),
              },
            ],
      checklist: buildChecklist(row.checklist),
    };
  });
}
