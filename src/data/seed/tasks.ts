import type { Priority, Task, TaskStatus } from "@/domain/types";

type Row = [string, string, string | null, string | null, Priority, TaskStatus, number];

// title, client, campaign, assignee, priority, status, due offset
const rows: Row[] = [
  [
    "Refresh negative keyword list",
    "harbour",
    "harbour_search",
    "tm_omar",
    "High",
    "In progress",
    1,
  ],
  [
    "Publish Rotterdam–Milan corridor guide",
    "harbour",
    "harbour_seo",
    "tm_lena",
    "Medium",
    "To do",
    5,
  ],
  [
    "Send monthly performance report",
    "harbour",
    "harbour_search",
    "tm_priya",
    "High",
    "In review",
    0,
  ],
  ["Design spring menu carousel", "verde", "verde_meta", "tm_sofia", "High", "In progress", -2],
  ["Write win-back email sequence", "verde", "verde_email", "tm_tom", "Medium", "To do", 3],
  ["Test two new audience segments", "verde", "verde_meta", "tm_omar", "Medium", "To do", 2],
  [
    "Approve launch creative with client",
    "atlas",
    "atlas_meta",
    "tm_tom",
    "Urgent",
    "In review",
    1,
  ],
  ["Set up trial sign-up tracking", "atlas", "atlas_meta", "tm_omar", "Urgent", "In progress", -1],
  ["Schedule launch week posts", "atlas", "atlas_meta", "tm_tom", "Medium", "To do", 4],
  ["Review clinic landing pages", "meridian", "meridian_search", "tm_daniel", "High", "To do", -3],
  [
    "Draft patient education calendar",
    "meridian",
    "meridian_social",
    "tm_sofia",
    "Medium",
    "To do",
    8,
  ],
  ["Fix duplicate title tags", "fernway", "fernway_seo", "tm_lena", "Low", "In progress", 6],
  ["Prepare January booking email", "fernway", null, "tm_lena", "High", "To do", 7],
  ["Collect brand guidelines", "brightwell", null, "tm_daniel", "High", "To do", 2],
  [
    "Cut three e-bike teaser videos",
    "cobalt",
    "cobalt_social",
    "tm_sofia",
    "Medium",
    "In progress",
    3,
  ],
  ["Localise ad copy into German", "cobalt", "cobalt_social", "tm_priya", "Medium", "To do", 2],
  ["Confirm restart date", "kestrel", "kestrel_shop", "tm_tom", "Low", "To do", 10],
  ["Quarterly strategy review deck", "harbour", null, "tm_priya", "Medium", "To do", 9],
  ["Autumn campaign wrap-up", "fernway", "fernway_autumn", "tm_tom", "Low", "Done", -12],
  ["Kick-off call with Cobalt", "cobalt", null, "tm_priya", "Medium", "Done", -30],
  ["Conversion tracking audit", "meridian", "meridian_search", "tm_omar", "High", "Done", -6],
];

export function buildTasks(
  day: (offset: number) => string,
  ago: (hours: number) => string,
): Task[] {
  return rows.map(([title, client, campaign, assigneeId, priority, status, due], index) => ({
    id: `tsk_${index + 1}`,
    title,
    description: `${title}. Keep the client workspace updated when the status changes.`,
    clientId: `cli_${client}`,
    campaignId: campaign ? `cmp_${campaign}` : null,
    assigneeId,
    priority,
    status,
    dueDate: day(due),
    createdAt: ago(24 * 14),
    history: [{ id: `his_t${index + 1}`, message: "Task created", at: ago(24 * 14 - index) }],
  }));
}
