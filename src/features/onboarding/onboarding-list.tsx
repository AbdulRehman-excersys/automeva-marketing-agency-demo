"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import {
  Avatar,
  Card,
  EmptyState,
  PageHeader,
  Progress,
  StatusBadge,
} from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { ONBOARDING_STEPS, progressOf } from "@/domain/logic/onboarding";
import { onboardingProgress } from "@/domain/logic/selectors";
import { timeAgo } from "@/lib/format";
import { useData } from "@/store/app-store";

export function OnboardingList() {
  const data = useData();
  const clients = data.clients.filter(
    (client) =>
      client.status === "Onboarding" ||
      data.onboardings.some((item) => item.clientId === client.id),
  );

  return (
    <>
      <PageHeader
        title="AI Client Onboarding"
        description="Turn scattered information into an organised client workspace."
        actions={
          <Button asChild variant="primary">
            <Link href="/clients?new=1">Sign a new client</Link>
          </Button>
        }
      />
      {clients.length === 0 ? (
        <Card>
          <EmptyState
            icon={Sparkles}
            title="Nothing to onboard"
            description="Sign a new client and the guided workflow opens here."
          />
        </Card>
      ) : (
        <ul className="stagger grid gap-3 lg:grid-cols-2">
          {clients.map((client) => {
            const record = data.onboardings.find((item) => item.clientId === client.id);
            const progress = record ? progressOf(record) : onboardingProgress(data, client);
            const stage = record?.completedAt
              ? "Completed"
              : record
                ? `Next: ${ONBOARDING_STEPS[record.step]!.title}`
                : "Not started";
            return (
              <li key={client.id}>
                <Card className="p-4 transition-shadow duration-200 hover:shadow-raised">
                  <div className="flex items-center gap-3">
                    <Avatar square name={client.company} className="size-10 text-sm" />
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-semibold">{client.company}</h2>
                      <p className="text-xs text-faint">
                        {client.industry} ·{" "}
                        {record
                          ? `updated ${timeAgo(record.updatedAt).toLowerCase()}`
                          : "signed, not started"}
                      </p>
                    </div>
                    <StatusBadge status={client.status} />
                  </div>
                  <div className="my-3 flex items-center gap-3">
                    <Progress value={progress} label={`${client.company} onboarding`} />
                    <span className="text-xs text-faint tabular-nums">{progress}%</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] text-muted">{stage}</span>
                    <Button asChild size="sm" variant={record?.completedAt ? "secondary" : "ai"}>
                      <Link href={`/onboarding/${client.id}`}>
                        {record?.completedAt ? "View brief" : progress > 0 ? "Resume" : "Start"}
                        <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
