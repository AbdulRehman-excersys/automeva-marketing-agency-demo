import type { Ctx } from "../context";
import type { AppState, Settings, TeamMember } from "../types";
import { updateById } from "./log";

export type MemberInput = Pick<TeamMember, "name" | "role" | "email" | "capacity">;

export const updateSettings = (state: AppState, patch: Partial<Settings>): AppState => ({
  ...state,
  settings: { ...state.settings, ...patch },
});

export const addTeamMember = (state: AppState, ctx: Ctx, input: MemberInput): AppState => ({
  ...state,
  team: [...state.team, { ...input, id: ctx.id("tm"), status: "Available" }],
});

export const updateTeamMember = (
  state: AppState,
  id: string,
  patch: Partial<TeamMember>,
): AppState => ({
  ...state,
  team: updateById(state.team, id, (member) => ({ ...member, ...patch })),
});

export function markRead(state: AppState, id?: string): AppState {
  if (!state.notifications.some((item) => !item.read && (!id || item.id === id))) return state;
  return {
    ...state,
    notifications: state.notifications.map((item) =>
      !id || item.id === id ? { ...item, read: true } : item,
    ),
  };
}
