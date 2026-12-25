"use client";

import { Check, CheckCircle2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  Avatar,
  Card,
  Details,
  Person,
  StatusBadge,
  Timeline,
} from "@/components/shared/primitives";
import { JourneyPanel } from "@/components/shared/journey";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form";
import type { Approval } from "@/domain/types";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatDate, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

function Stages({ status }: { status: Approval["status"] }) {
  const stages = ["Submitted", "Client review", status === "Pending" ? "Decision" : status];
  const reached = status === "Pending" ? 1 : 3;
  return (
    <ol className="flex items-center gap-2 text-xs">
      {stages.map((label, index) => (
        <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
              index < reached
                ? status === "Revisions requested" && index === 2
                  ? "border-bad bg-bad text-white"
                  : "border-accent bg-accent text-white"
                : index === reached
                  ? "border-accent text-accent"
                  : "border-line-strong text-faint",
            )}
          >
            {index < reached ? <Check className="size-3" /> : index + 1}
          </span>
          <span
            className={cn(
              "whitespace-nowrap",
              index > reached && "text-faint",
              index !== reached && "max-sm:sr-only",
            )}
          >
            {label}
          </span>
          {index < 2 && (
            <span
              aria-hidden
              className={cn("h-px flex-1", index < reached - 1 ? "bg-accent" : "bg-line-strong")}
            />
          )}
        </li>
      ))}
    </ol>
  );
}

export function ApprovalDetail({ approval }: { approval: Approval }) {
  const data = useData();
  const [feedback, setFeedback] = useState("");
  const [comment, setComment] = useState("");
  const [needsFeedback, setNeedsFeedback] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  /** The response form disappears after a decision, so bring the outcome into view. */
  const showOutcome = () =>
    top.current?.scrollIntoView?.({ block: "start", behavior: reduced ? "auto" : "smooth" });
  const client = data.clients.find((item) => item.id === approval.clientId);
  const campaign = data.campaigns.find((item) => item.id === approval.campaignId);

  const approve = () => {
    actions.decideApproval(approval.id, "Approved", feedback);
    setFeedback("");
    toast.success("Client approval recorded (simulated)");
    showOutcome();
  };
  const revise = () => {
    if (!feedback.trim()) return setNeedsFeedback(true);
    actions.decideApproval(approval.id, "Revisions requested", feedback);
    setFeedback("");
    toast.success("Revision request recorded (simulated)");
    showOutcome();
  };

  return (
    <Card>
      <div ref={top} className="scroll-mt-20 space-y-4 border-b p-5">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-faint">
            <span>{approval.type}</span>
            <StatusBadge status={approval.status} />
          </div>
          <h2 className="text-lg font-semibold">{approval.title}</h2>
          <p className="mt-1 text-muted">{approval.summary}</p>
          {approval.reportId && (
            <Link
              href={`/reports/${approval.reportId}`}
              className="mt-2 inline-block text-[13px] font-medium text-accent hover:underline"
            >
              Open the report
            </Link>
          )}
        </div>
        <Stages status={approval.status} />
        {approval.status !== "Pending" && (
          <p
            role="status"
            key={approval.status}
            className={cn(
              "flex animate-pop-in items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] font-semibold",
              approval.status === "Approved" ? "bg-good-soft text-good" : "bg-bad-soft text-bad",
            )}
          >
            {approval.status === "Approved" ? (
              <CheckCircle2 aria-hidden className="size-4" />
            ) : (
              <RotateCcw aria-hidden className="size-4" />
            )}
            {approval.status === "Approved"
              ? "Signed off by the client"
              : "The client asked for changes"}
          </p>
        )}
      </div>
      {approval.type === "Report" && approval.status === "Approved" && (
        <JourneyPanel clientId={approval.clientId} className="m-3 shadow-none" />
      )}
      <div className="border-b p-5">
        <Details
          items={[
            [
              "Client",
              <Link key="c" href={`/clients/${approval.clientId}`} className="hover:underline">
                {client?.company}
              </Link>,
            ],
            ["Campaign", campaign?.name ?? "—"],
            ["Submitted", formatDate(approval.submittedAt)],
            [
              "Account manager",
              <Person key="m" name={data.team.find((m) => m.id === approval.managerId)?.name} />,
            ],
          ]}
        />
      </div>
      {approval.status !== "Approved" && (
        <div className="space-y-2 border-b bg-subtle/50 p-5">
          <h3 className="text-[13px] font-semibold">Simulate the client&apos;s response</h3>
          <Textarea
            aria-label="Client feedback"
            aria-invalid={needsFeedback}
            placeholder={`Feedback from ${client?.contact.name ?? "the client"}`}
            value={feedback}
            onChange={(e) => {
              setFeedback(e.target.value);
              setNeedsFeedback(false);
            }}
          />
          {needsFeedback && (
            <p className="text-xs text-bad">Add feedback so the team knows what to change.</p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            {approval.status === "Pending" && (
              <Button variant="danger" onClick={revise}>
                <RotateCcw />
                Request revisions
              </Button>
            )}
            <Button data-tour="decide" variant="primary" onClick={approve}>
              <CheckCircle2 />
              Approve
            </Button>
          </div>
        </div>
      )}
      <div className="border-b p-5">
        <h3 className="mb-3 text-[13px] font-semibold">Comments</h3>
        <ul className="space-y-3">
          {approval.comments.map((item) => (
            <li key={item.id} className="flex gap-2.5">
              <Avatar name={item.author} className="size-6 text-[10px]" />
              <div className="min-w-0">
                <p className="text-xs text-faint">
                  {item.author} · {timeAgo(item.at)}
                </p>
                <p className="text-[13px] break-words">{item.body}</p>
              </div>
            </li>
          ))}
          {approval.comments.length === 0 && (
            <li className="text-[13px] text-muted">No comments yet.</li>
          )}
        </ul>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!comment.trim()) return;
            actions.addApprovalComment(approval.id, comment.trim());
            setComment("");
          }}
        >
          <Input
            aria-label="Add a comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add an internal comment"
            className="min-w-0 flex-1 text-[13px]"
          />
          <Button type="submit" disabled={!comment.trim()}>
            Comment
          </Button>
        </form>
      </div>
      <div className="p-5">
        <h3 className="mb-3 text-[13px] font-semibold">Activity timeline</h3>
        <Timeline
          items={approval.timeline.map((entry) => ({
            id: entry.id,
            title: entry.message,
            meta: timeAgo(entry.at),
          }))}
        />
      </div>
    </Card>
  );
}
