import type { Metadata } from "next";
import { Suspense } from "react";
import { BillingView } from "@/features/billing/billing-view";

export const metadata: Metadata = { title: "Billing" };

export default function Page() {
  return (
    <Suspense>
      <BillingView />
    </Suspense>
  );
}
