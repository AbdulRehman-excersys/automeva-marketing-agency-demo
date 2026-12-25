"use client";

import { FileImage, FileText, Film, Palette, Shapes } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Card, CardHeader, EmptyState, Progress, Timeline } from "@/components/shared/primitives";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import type { Client, ClientAsset } from "@/domain/types";
import { formatDate, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { actions } from "@/store/actions";
import { useData } from "@/store/app-store";

const ASSET_ICONS: Record<ClientAsset["kind"], typeof Shapes> = {
  Logo: Shapes,
  "Brand guidelines": Palette,
  Photography: FileImage,
  Copy: FileText,
  Video: Film,
};

export function AssetsPanel({ client }: { client: Client }) {
  return (
    <Card>
      <CardHeader title="Client assets" description="Names only; this demo stores no files" />
      {client.assets.length === 0 ? (
        <EmptyState
          icon={Shapes}
          title="No assets yet"
          description="Assets marked as received during onboarding appear here."
        />
      ) : (
        <ul className="divide-y">
          {client.assets.map((asset) => {
            const Icon = ASSET_ICONS[asset.kind];
            return (
              <li key={asset.id} className="flex items-center gap-3 px-4 py-2.5">
                <Icon aria-hidden className="size-4 text-faint" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{asset.name}</span>
                  <span className="text-xs text-faint">
                    {asset.kind} · added {formatDate(asset.addedAt)}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export function ChecklistPanel({ client }: { client: Client }) {
  const done = client.checklist.filter((item) => item.done).length;
  return (
    <Card>
      <CardHeader
        title="Onboarding checklist"
        description={`${done} of ${client.checklist.length} complete`}
      />
      <div className="px-4 pt-3">
        <Progress value={(done / client.checklist.length) * 100} label="Checklist progress" />
      </div>
      <ul className="px-2 py-2">
        {client.checklist.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] hover:bg-subtle">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => actions.toggleChecklist(client.id, item.id)}
              />
              <span className={cn(item.done && "text-faint line-through")}>{item.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function NotesPanel({ client }: { client: Client }) {
  const { team } = useData();
  const [body, setBody] = useState("");
  const [error, setError] = useState(false);

  return (
    <Card>
      <CardHeader title="Notes" />
      <form
        className="space-y-2 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!body.trim()) return setError(true);
          actions.addNote(client.id, body);
          setBody("");
          toast.success("Note added");
        }}
      >
        <Textarea
          aria-label="New note"
          aria-invalid={error}
          placeholder="Add context for the team"
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setError(false);
          }}
        />
        {error && <p className="text-xs text-bad">Write something before saving.</p>}
        <div className="flex justify-end">
          <Button type="submit" size="sm">
            Add note
          </Button>
        </div>
      </form>
      <ul className="divide-y border-t">
        {client.notes.map((note) => (
          <li key={note.id} className="px-4 py-3">
            <p className="text-[13px] break-words whitespace-pre-wrap">{note.body}</p>
            <p className="mt-1 text-xs text-faint">
              {team.find((m) => m.id === note.authorId)?.name} · {timeAgo(note.createdAt)}
            </p>
          </li>
        ))}
        {client.notes.length === 0 && (
          <li className="px-4 py-6 text-center text-[13px] text-muted">No notes yet.</li>
        )}
      </ul>
    </Card>
  );
}

export function ActivityPanel({ clientId }: { clientId: string }) {
  const events = useData().activity.filter((event) => event.clientId === clientId);
  return (
    <Card>
      <CardHeader title="Activity timeline" />
      <div className="p-4">
        {events.length ? (
          <Timeline
            items={events.map((event) => ({
              id: event.id,
              title: (
                <>
                  <span className="font-medium">{event.actor}</span> {event.message}
                </>
              ),
              meta: timeAgo(event.at),
            }))}
          />
        ) : (
          <p className="text-[13px] text-muted">Activity for this client will appear here.</p>
        )}
      </div>
    </Card>
  );
}
