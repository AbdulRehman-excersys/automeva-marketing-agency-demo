# Automeva AgencyFlow AI (demo)

An interactive sales demo of an agency operations platform: client onboarding, campaigns, tasks, reporting, client approvals and workflow automation.

Everything runs in the browser with fictional data. There is no backend, no external account, no paid API and no AI model.

## Run it

Requires Node.js 22.22.2 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

For a sales meeting, use the production build (faster page changes):

```bash
npm run build
npm start
```

## Check it

| Command             | Does                             |
| ------------------- | -------------------------------- |
| `npm run typecheck` | TypeScript, strict               |
| `npm run lint`      | ESLint                           |
| `npm test`          | Vitest and React Testing Library |
| `npm run build`     | Production build                 |
| `npm run check`     | All four in order                |
| `npm run format`    | Prettier                         |

## Presenting (5–7 minutes)

On a first visit a welcome screen offers **Start the guided demo** or **Explore on my own**.

The guided demo adds a bar at the bottom. Its button always moves the story forward:

- **Go** opens the screen for the next step and rings the control to use.
- On that screen the button is named after the action (for example **Launch campaign**) and performs it with sample data.

You can present the whole journey from that one button, or click the ringed controls yourself; the bar follows either way. Some steps tick themselves off: the dashboard updates on signing, and an automation queues a new report for approval.

Before a call, pick the market in the top bar (**US · USD**, **UK · GBP** or **EU · EUR**, also under Settings) and use **Reset demo**. Switching changes currency symbols and date style only; amounts are not converted, and text already generated (briefs, report summaries) keeps the currency it was written in.

Before each meeting press **Reset demo**. To see the welcome screen again, use the avatar menu → **Show the welcome screen**.

| #     | Bar button or screen                     | Say this                                         |
| ----- | ---------------------------------------- | ------------------------------------------------ |
| 1     | Sign sample client                       | "You've just won a client."                      |
| 2     | Overview                                 | "Here's exactly where they stand."               |
| 3–4   | Start with sample → Fill sample answers  | "One guided place instead of scattered email."   |
| 5     | Generate brief                           | "A structured brief the whole team can use."     |
| 6     | Create the plan                          | "The delivery plan creates itself."              |
| 7     | Send invoice                             | "The first retainer invoice is already drafted." |
| 8     | Assign the team                          | "Work goes to whoever has room."                 |
| 9     | Launch campaign                          | "Track it from one place."                       |
| 10–11 | Generate report (approval queues itself) | "A client-ready preview in seconds."             |
| 12    | Approve report                           | "Sign-off is on record."                         |
| 13    | Log extra work                           | "Extra requests get priced, not given away."     |
| 14    | Approve and pay (client view)            | "This is what your client sees."                 |
| 15    | Overview                                 | "Work and money, one story."                     |

Also worth showing: **Billing** (overdue invoice, reminder, profit by client), **Integrations**, and **Settings → Data and privacy**.

## Questions you are likely to get

| They ask                                  | Answer                                                             |
| ----------------------------------------- | ------------------------------------------------------------------ |
| How do we get paid?                       | The demo shows invoicing and payment. No real money moves.         |
| Does it connect to Xero, Google Ads, etc? | Planned, not connected. The Integrations screen lists them.        |
| Is the AI real?                           | No. Briefs and reports are templates over the answers.             |
| Is the profit figure real?                | It is an estimate from sample numbers, not tracked time.           |
| GDPR, sign-in, data location?             | Not built. Settings → Data and privacy shows what is planned.      |
| EU e-invoicing?                           | Not supported. The plan is to connect to software that handles it. |

Optional extra: on **Automations**, press **Run now** to watch a workflow execute step by step.

For recording, use a 1280×720 window or larger. Be upfront that the figures and the AI text are simulated. The newly signed campaign has not launched yet, so its report is labelled an illustrative preview.

## Structure

```
src/
  app/          routes only
  components/   ui (primitives in the shadcn/ui pattern), layout, shared
  features/     one folder per screen area
  domain/       types, Zod schemas, pure use-cases (logic/)
  data/         seed data and the repository (localStorage)
  store/        Zustand store and UI-facing actions
  hooks/        motion, highlight and UI-preference hooks
  lib/
tests/
```

Data flow: component → `store/actions` → pure use-case `(state, ctx, input) => state` → store → repository. Time and IDs are injected through `ctx`, so logic is deterministic in tests. To add a backend, implement `DemoRepository` in `data/repository.ts` (it will need to become asynchronous) and move the use-cases server-side.

## Real versus simulated

**Working:** navigation, search, filters, sorting, forms and validation, onboarding with autosave and resume, client, campaign and task changes, approvals, invoice and extra-work statuses, automation toggles and runs, notifications, workload balancing, the client line and guided demo, settings, reset, persistence across reloads.

**Simulated:** AI brief and report text (templates over your answers), performance metrics (seeded random numbers), client decisions and payments, profit estimates, automation execution. Nothing is sent or connected.

## Known limitations

- No authentication, roles or multi-user sync. Data lives in one browser.
- Billing, payments, the client view and profit figures are simulations for presenting. There is no time tracking, tax or VAT handling, or e-invoicing.
- Currency can be shown as USD, GBP or EUR without conversion. UI is English only.
- Asset entries are names only; no file upload.
- There is no background scheduler: the overdue automation runs when you press **Run now**.
- The UI primitives are hand-written on Radix in the shadcn/ui style; the shadcn CLI was not used.
- Two tabs open at once will overwrite each other's changes.
- Checked in Chrome at 390, 820, 1280 and 1440px widths. Not checked in Safari, Firefox, on physical devices or with a screen reader.
- The interface has a light theme only.
- Sidebar, welcome-screen and guided-bar preferences are kept per browser; Reset demo leaves the sidebar and welcome choices alone.
- ESLint is held at v9 for compatibility with the Next.js lint config.

## Next steps toward production

1. API and PostgreSQL behind the repository, with authentication, organisations and roles.
2. LLM-generated briefs and report narrative, with human review before anything reaches a client.
3. Read-only connectors for Google Ads, Meta, GA4 and Search Console.
4. A durable job runner for automations, plus email and Slack notifications.
5. A client portal for approvals, file storage, audit log, GDPR and UAE PDPL tooling.
# automeva-marketing-agency-demo
