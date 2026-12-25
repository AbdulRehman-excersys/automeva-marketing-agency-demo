# Design audit: Automeva AgencyFlow AI

Reviewed 25 December 2026, before the design upgrade, from screenshots of every route at
390, 820, 1280 and 1440 px and from the source. Scope is AgencyFlow AI only.

## Current strengths

- A restrained, consistent palette with one accent and accessible status badges (dot plus text).
- Every control does real work; the 12-step storyline is derived from actual data.
- Simulated output is labelled honestly.
- Shared primitives (card, table, dialog, field) keep screens consistent.
- Tables collapse to labelled cards on small screens; no horizontal overflow.

## Current weaknesses

| Area        | Problem                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| Identity    | Reads as a generic admin template: five identical KPI cards, then a grid of equal boxes.                                  |
| Sales story | Nothing on screen shows the journey from new client to approval. The presenter has to open a drawer to know what is next. |
| Hierarchy   | Every card has the same weight, so the eye has no starting point.                                                         |
| Dashboard   | The onboarding card is mostly empty; activity and automation lists run far below the fold.                                |
| First run   | No introduction; the visitor lands in data with no explanation that it is sample data.                                    |
| Feedback    | Status changes and assignments update silently; new records do not stand out.                                             |

## Navigation problems

- Sidebar cannot collapse, so a 1280 px laptop clips the campaigns table.
- No breadcrumbs; back links are inconsistent between detail pages.
- No user menu; reset is an unlabelled icon.
- The only environment indicator is a small "Demo workspace" chip that explains nothing.

## Component inconsistencies

- Page headers differ (onboarding, report and client pages each build their own).
- Metric blocks exist in three styles (dashboard, campaign, report).
- One comment input is hand-styled instead of using the shared `Input`.
- Toasts sit bottom-right and cover content near primary actions.

## Animation opportunities

- Dialogs, drawers and menus animate in but vanish instantly on close.
- KPI values, charts and progress bars appear with no transition.
- Automation "Run now" shows only a label change.
- The AI brief appears all at once after generating.

## Interaction improvements

- One-click "balance workload" for unassigned tasks.
- Show automation steps executing one by one.
- Highlight rows that have just changed.
- Make the next step in the client journey a button on the relevant pages.

## Responsive issues

- Approvals tabs are clipped on phones.
- Campaigns table is cut off at 1280 px.
- Onboarding "Save and continue" can sit below the fold on short laptop screens.

## Accessibility issues

- Faint text (`#6f7875`) is near the 4.5:1 limit on tinted backgrounds.

## Recommended visual direction

**"The client line."** An agency's work is a relay: sign, onboard, plan, assign, launch,
report, approve. The product should make that line visible everywhere. It is the one bold,
recognisable element; everything around it stays quiet.

- Colour: cool paper `#F4F6F5`, ink `#121A19`, deep pine `#0B1917` for the shell, pine-teal
  `#0D6B58` as the single accent, mint `#8FE3BF` only on dark surfaces and the client line.
  Violet stays reserved for simulated AI output.
- Type: Geist, with a fixed scale (12, 13, 14, 16, 22, 28) and tabular figures for data.
- Shape: radius by role (6 controls inside, 8 controls, 14 panels).
- Layout: left aligned; one focal area per screen; metrics in a single ruled strip rather
  than separate cards.
- Motion: 150 to 250 ms, mostly answering an action; drawers 280 ms; all disabled by
  `prefers-reduced-motion`. CSS only, no new animation dependency.

## Implementation priorities

1. Tokens, motion, component states.
2. Shell: collapsible sidebar, breadcrumbs, user menu, data indicator, notifications.
3. Client line, dashboard, welcome screen, presenter bar.
4. Journey screens: onboarding, brief, assignment, automation run, report, approval.
5. Remaining screens, responsive fixes, accessibility check.

## What was done

All five priorities above were implemented. Decisions worth knowing:

- The client line is derived from real records (`domain/logic/journey.ts`); an open onboarding holds a client at "Signed".
- Guided mode is opt-in, sits in the page flow and can be closed.
- Motion is CSS only. With reduced motion, animations, count-ups and chart transitions are off and automation runs finish at once.
- KPI cards became one ruled strip, used on the dashboard, campaign and report pages.

## Verification

- Scripted Chrome run of the 12-step journey with no console errors.
- No horizontal page overflow on 15 routes at 390, 820 and 1280 px.
- axe (WCAG 2.1 A and AA plus best practice) on 15 routes and the main dialogs: the only
  remaining reports are with the account menu open, where the menu library hides the page
  behind it from assistive technology.
- Keyboard tabbing reaches the navigation and top bar in order, starting at "Skip to content".

## Remaining limitations

- Light theme only.
- Not checked in Safari, Firefox, on physical devices or with a screen reader.
- Animation smoothness was not measured on low-powered hardware.
- Toasts appear at the bottom left for three seconds; on phones they can briefly cover a
  footer button.

## Guided demo fix (26 December 2026)

- **Stall at step 8.** The bar's **Go** button linked to the page already open, so nothing happened. The earlier scripted run used the on-page controls and never pressed **Go**, so it missed this. The same self-link existed on the client line's action button.
- **Change.** **Go** now rings the target control; on that screen the button performs the step. Campaign pages have a **Launch campaign** button, and launching moves a future start date to today.
- **Also fixed.** Screens now follow a new link to the same route (reports, approvals, tasks). A client with an approved report is no longer asked to send it again.
- **Added.** US, UK and EU currency and date styles.
- **Checked.** All 12 steps using only the bar button, in Chrome at 1440 and 390 px, with no console errors.

## Money in the demo story (26 December 2026)

- **Gap.** The journey ended at approval and never showed the agency being paid.
- **Added.** Billing screen, three money figures on the overview, extra-work approval, client view, integrations (all marked planned) and a data and privacy tab. The guided demo is now 15 steps.
- **Checked.** All 15 steps from the bar button in Chrome at 1440 and 390 px; new screens at 390, 820 and 1440 px; no console errors. axe reports only the account-menu items noted above.
