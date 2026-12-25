import type { Metadata } from "next";
import { PortalView } from "@/features/portal/portal-view";

export const metadata: Metadata = { title: "Client view" };

export default async function Page({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  return <PortalView clientId={clientId} />;
}
