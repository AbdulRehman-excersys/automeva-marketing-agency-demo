import type { Metadata } from "next";
import { ReportView } from "@/features/reports/report-view";

export const metadata: Metadata = { title: "Report" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReportView id={id} />;
}
