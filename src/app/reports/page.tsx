import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportsView } from "@/features/reports/reports-view";

export const metadata: Metadata = { title: "Reporting" };

export default function Page() {
  return (
    <Suspense>
      <ReportsView />
    </Suspense>
  );
}
