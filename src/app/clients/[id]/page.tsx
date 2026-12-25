import type { Metadata } from "next";
import { ClientDetailView } from "@/features/clients/client-detail-view";

export const metadata: Metadata = { title: "Client workspace" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClientDetailView id={id} />;
}
