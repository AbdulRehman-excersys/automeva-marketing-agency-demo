import { nowIso, type Ctx } from "../context";
import type { ActivityEvent, AppState, Notification } from "../types";

export function actorName(state: AppState): string {
  return state.team.find((member) => member.id === state.currentUserId)?.name ?? "System";
}

export function addActivity(
  state: AppState,
  ctx: Ctx,
  event: Pick<ActivityEvent, "message" | "kind" | "clientId"> & { actor?: string },
): AppState {
  const entry: ActivityEvent = {
    id: ctx.id("act"),
    at: nowIso(ctx),
    actor: event.actor ?? actorName(state),
    ...event,
  };
  return { ...state, activity: [entry, ...state.activity].slice(0, 200) };
}

/** Respects the in-app notification preferences set under Settings. */
export function notify(
  state: AppState,
  ctx: Ctx,
  notification: Pick<Notification, "title" | "href" | "category">,
): AppState {
  if (!state.settings.notifications[notification.category]) return state;
  const entry: Notification = { id: ctx.id("ntf"), at: nowIso(ctx), read: false, ...notification };
  return { ...state, notifications: [entry, ...state.notifications].slice(0, 50) };
}

export function updateById<T extends { id: string }>(
  items: T[],
  id: string,
  update: (item: T) => T,
): T[] {
  return items.map((item) => (item.id === id ? update(item) : item));
}
