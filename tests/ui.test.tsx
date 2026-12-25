import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApprovalDetail } from "@/features/approvals/approval-detail";
import { AutomationsView } from "@/features/automations/automations-view";
import { CompanyStep, GoalsStep } from "@/features/onboarding/steps";
import { signClient } from "@/domain/logic/clients";
import { testCtx, newClient } from "./helpers";
import { useAppStore, useData } from "@/store/app-store";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));

const data = () => useAppStore.getState().data!;
let clientId = "";

beforeEach(() => {
  useAppStore.setState({ data: null });
  useAppStore.getState().hydrate();
  useAppStore.getState().apply((state) => {
    const result = signClient(state, testCtx(), newClient);
    clientId = result.clientId;
    return result.state;
  });
});

const record = () => data().onboardings.find((item) => item.clientId === clientId)!;

describe("onboarding forms", () => {
  it("shows validation errors and does not advance", async () => {
    render(<GoalsStep record={record()} />);
    await userEvent.click(screen.getByRole("button", { name: /save and continue/i }));
    expect(await screen.findByText("Pick at least one goal")).toBeInTheDocument();
    expect(record().completedSections).toHaveLength(0);
  });

  it("autosaves typing and completes the step", async () => {
    render(<CompanyStep record={record()} />);
    const role = screen.getByLabelText("Contact role");
    await userEvent.clear(role);
    await userEvent.type(role, "Founder");
    expect(record().data.company.contactRole).toBe("Founder");
    await userEvent.click(screen.getByRole("button", { name: /save and continue/i }));
    await vi.waitFor(() => expect(record().completedSections).toContain("company"));
    expect(record().step).toBe(1);
  });
});

describe("approval detail", () => {
  function Harness() {
    const approval = useData().approvals.find((item) => item.id === "apr_atlas_creative")!;
    return <ApprovalDetail approval={approval} />;
  }

  it("requires feedback before requesting revisions, then records the decision", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: /request revisions/i }));
    expect(screen.getByText(/add feedback so the team/i)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Client feedback"), "Brighter opening frame");
    await userEvent.click(screen.getByRole("button", { name: /request revisions/i }));
    expect(data().approvals.find((item) => item.id === "apr_atlas_creative")?.status).toBe(
      "Revisions requested",
    );
    expect(screen.getByText("Brighter opening frame")).toBeInTheDocument();
  });
});

describe("automation card", () => {
  it("plays the steps and then records a run", async () => {
    render(<AutomationsView />);
    const before = data().runs.length;
    await userEvent.click(screen.getAllByRole("button", { name: "Run now" })[0]!);
    await vi.waitFor(() => expect(data().runs.length).toBeGreaterThan(before), { timeout: 3000 });
  });
});
