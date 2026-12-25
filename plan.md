# Automeva AgencyFlow AI — Build Plan

Interactive sales demo of an agency operations platform. Local only: no paid APIs, no credentials, no backend.

## 1. Product vision

One workspace where a signed client becomes an organised delivery plan: onboarding, campaigns, tasks, reporting and client sign-off, with repetitive hand-offs handled by visible automations.

## 2. Target audience and ICP

Independent digital, social, performance, SEO, paid media and creative agencies (about 8–60 people) in the US, UK, Europe and UAE, running 10–60 retainer clients. Buyers: founders and owners. Daily users: operations, account and campaign managers.

## 3. Agency operational problems

- Onboarding answers scattered across email, chat, calls and spreadsheets.
- Briefs rewritten by hand; first tasks created late or not at all.
- No single view of who is overloaded, what is overdue and what waits on the client.
- Monthly reporting assembled manually.
- Client approvals buried in message threads.

## 4. Product positioning

"The operations layer between signing a client and delivering for them." It is not an ad platform, a CRM or an HR tool. The demo makes no claims about revenue, retention or productivity gains.

## 5. Demo storyline (3–5 minutes)

Sample agency: Northlight Studio. New client: Solstice Skin Co.

1. Sign the new client. 2. It appears on the dashboard. 3. Open onboarding. 4. Collect requirements (a "Use sample answers" control keeps it quick). 5. Generate the AI brief. 6. Finish: tasks are created by automation. 7. Assign tasks. 8. Set the campaign Active. 9. Generate a report. 10. It lands in the Approval Center. 11. Approve or request revisions. 12. Dashboard shows the activity.
   A built-in **Demo guide** ticks these off from real state and links to each step. **Reset demo** restores the seed.

## 6. User personas

| Persona                    | Needs                            | Main screens                |
| -------------------------- | -------------------------------- | --------------------------- |
| Maya, founder              | Health of the agency at a glance | Dashboard, Clients          |
| Daniel, operations manager | Capacity, overdue work, process  | Tasks, Team, Automations    |
| Priya, account manager     | Client context, approvals        | Client workspace, Approvals |
| Tom, campaign manager      | Delivery and reporting           | Campaigns, Reports          |

## 7. Feature list

Dashboard with date range; client directory and workspace; 10-step onboarding with autosave; campaigns (create, edit, status, assignee); tasks (list, board, drawer); simulated AI reports; approval center; automation center; team workload; settings; global search; notifications; demo guide and reset.

## 8. Screen inventory

| Route                           | Screen                          |
| ------------------------------- | ------------------------------- |
| `/`                             | Overview dashboard              |
| `/clients`                      | Client management               |
| `/clients/[id]`                 | Client workspace                |
| `/onboarding`                   | Onboarding queue                |
| `/onboarding/[clientId]`        | Onboarding workflow             |
| `/campaigns`, `/campaigns/[id]` | Campaigns and detail            |
| `/tasks`                        | Tasks                           |
| `/reports`, `/reports/[id]`     | Reporting center and report     |
| `/approvals`                    | Approval center                 |
| `/automations`                  | Automation center               |
| `/team`                         | Team                            |
| `/settings`                     | Settings and demo configuration |

## 9. UI/UX design direction

- Calm, dense, editorial B2B. Warm off-white canvas, white surfaces, hairline borders, very light shadows.
- Identity: deep pine sidebar, one pine-teal accent; violet is reserved for AI-generated content so it is always recognisable.
- Geist Sans (self-hosted), tabular numerals for figures. 14px base, 4px spacing grid, 8–10px radii.
- Status is always text plus a dot, never colour alone. Motion 150–200ms, disabled for reduced-motion users.

## 10. Technology stack and justification

| Choice                                                          | Reason                                                                                        |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Next.js App Router, React, TypeScript strict                    | Requested; file routing and a path to a server backend                                        |
| Tailwind CSS 4                                                  | Token-driven styling                                                                          |
| shadcn/ui pattern (Radix primitives + CVA), source kept in repo | Accessible behaviour with full visual control                                                 |
| Lucide, Recharts, Sonner                                        | Icons, charts, toasts                                                                         |
| React Hook Form + Zod                                           | Typed validation shared with tests                                                            |
| Zustand                                                         | State is shared by almost every screen; smaller than a Context + reducer setup with selectors |
| Vitest + React Testing Library, ESLint, Prettier                | Quality gates                                                                                 |

## 11. Application architecture

```
UI (app/, features/) → store (Zustand) → domain use-cases (pure) → domain types
                              ↓
                     repository interface → localStorage implementation → seed data
```

Every mutation is a pure function `(state, input, context) => state`. The store only calls it and saves. Replacing localStorage with an API means replacing the repository.

## 12. Folder structure

```
src/
  app/            routes (thin)
  components/ui   design-system primitives
  components/layout, components/shared
  features/<name> screen-level components
  domain/         types, schemas, pure logic and use-cases
  data/           seed data and repository
  store/          Zustand store
  hooks/, lib/
tests/
```

## 13. Component architecture

Routes render one feature view. Feature views compose shared pieces (PageHeader, StatTile, StatusBadge, EmptyState, ProgressBar, Avatar, data table). Files stay small; derived values come from `domain/selectors`.

## 14. Data models

Agency, Settings, TeamMember, Client (contact, package, notes, assets, checklist), OnboardingDraft, OnboardingBrief, Campaign, Task (history), Approval (comments, timeline), Report, Automation, AutomationRun, ActivityEvent, Notification. Relationships are by stable string ID.

## 15. Mock data strategy

Fictional agency, people and companies; `.example` domains only. The seed is generated relative to the day it is loaded, so deadlines always look current. Performance figures are deterministic per campaign and period and labelled **Simulated**.

## 16. Workflow simulation strategy

Domain events (`client.signed`, `onboarding.completed`, `campaign.scheduled`, `report.generated`, `approval.revision_requested`, `task.overdue`) pass through a small automation engine. Enabled automations really change demo state and log a run; disabled ones do nothing. "AI" text is built from templates using the collected answers, with a short staged delay.

## 17. State management

One persisted store for domain data. Filters, dialogs and views stay local component state.

## 18. Responsive design

Desktop first (1280–1440px). Below 1024px the sidebar becomes a drawer. Tables become stacked rows on phones; drawers go full width; the board scrolls horizontally.

## 19. Accessibility

Semantic landmarks, skip link, labelled controls, Radix focus management, visible focus rings, keyboard alternatives to drag and drop, text equivalents for charts, AA contrast.

## 20. Testing strategy

Unit tests for domain logic (onboarding, automation engine, reports, selectors, repository); component tests for key forms and flows; scripted browser walkthrough of the storyline with console-error and overflow checks; typecheck, lint and production build.

## 21. Development phases

- [x] Phase 1: inspection and planning
- [x] Phase 2: foundation and app shell
- [x] Phase 3: core screens
- [x] Phase 4: interactive workflows
- [x] Phase 5: polish and QA

## 22. Acceptance criteria

- `npm run typecheck`, `lint`, `test` and `build` pass.
- The 12-step storyline completes from a fresh reset.
- Every visible control does something.
- No console errors; no page-level horizontal scroll at 390px.
- Simulated metrics and workflows are labelled.
- State survives reload; reset restores the seed.

## 23. Demo limitations

No authentication, roles, real payments, real AI, integrations, file uploads or multi-user sync. Data lives in one browser. Single currency (USD).

## 24. Future production roadmap

1. API and PostgreSQL behind the repository interface; auth, organisations, roles.
2. LLM-backed briefs and report narrative with human review.
3. Read-only Google Ads, Meta, GA4 and Search Console connectors.
4. Durable job runner for automations; email and Slack notifications.
5. Client portal for approvals; file storage; audit log; GDPR and UAE PDPL tooling.

## Progress log

- Phase 1: parent folder inspected (`~/AbdulRehman`); the target folder existed and was empty. Other projects left untouched.

- Phase 2: Next.js 16, TypeScript 5.9 strict, Tailwind 4, design tokens, primitives, app shell. shadcn CLI not used; primitives written on Radix in the same pattern.
- Phase 3: dashboard, clients, client workspace, campaigns, tasks, team, settings.
- Phase 4: onboarding, AI brief simulation, task creation, reporting, approvals, automations, activity, demo guide and reset.
- Phase 5: typecheck, lint, 27 tests and production build pass; scripted 12-step walkthrough in Chrome with no console errors; layout checks at 390, 820 and 1280px. Fixed: phone-width overflow in the onboarding stepper, missing resumable record for the seeded onboarding client, pre-launch reports now labelled illustrative, completed tasks sort after open ones.

- **Phase 6, design and interaction upgrade (25 December 2026):** see `design-audit.md`. Added cool-neutral tokens and motion tokens, collapsible sidebar with breadcrumbs and account menu, sample-data indicator, welcome screen, guided bar, the client line with next actions (`domain/logic/journey.ts`), balance workload (`balanceAssignments`), step-by-step automation runs, row highlights, exit transitions and reduced-motion support. No new runtime dependencies.

- 26 December 2026: guided demo can be run from the bar button alone; launch button; region and currency setting.

- 26 December 2026: added simulated billing, extra work, client view, profit estimate, integrations list and privacy tab. This extends the original "no billing" scope at the owner's request, for presentation only.

## Plan review

Checked before implementation: every required screen (A–K) maps to a route; each storyline step maps to a use-case; each automation maps to a domain event; settings are limited to options that change behaviour.
