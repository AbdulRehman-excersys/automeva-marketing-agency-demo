"use client";

import { toast } from "sonner";
import { Select } from "@/components/ui/form";
import { CAMPAIGN_STATUSES, type Campaign, type CampaignStatus } from "@/domain/types";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

export function CampaignStatusSelect({
  campaign,
  className,
}: {
  campaign: Campaign;
  className?: string;
}) {
  return (
    <Select
      aria-label={`Status of ${campaign.name}`}
      className={className}
      value={campaign.status}
      onChange={(event) => {
        const status = event.target.value as CampaignStatus;
        if (status === "Active") actions.launchCampaign(campaign.id);
        else actions.updateCampaign(campaign.id, { status });
        toast.success(`${campaign.name} is now ${status}`);
      }}
    >
      {CAMPAIGN_STATUSES.map((status) => (
        <option key={status}>{status}</option>
      ))}
    </Select>
  );
}

export function CampaignAssigneeSelect({
  campaign,
  className,
}: {
  campaign: Campaign;
  className?: string;
}) {
  const { team } = useData();
  return (
    <Select
      aria-label={`Team member for ${campaign.name}`}
      className={className}
      value={campaign.assigneeId ?? ""}
      onChange={(event) => {
        actions.updateCampaign(campaign.id, { assigneeId: event.target.value || null });
        toast.success("Assignment updated");
      }}
    >
      <option value="">Unassigned</option>
      {team.map((member) => (
        <option key={member.id} value={member.id}>
          {member.name}
        </option>
      ))}
    </Select>
  );
}
