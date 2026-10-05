import type { Metadata } from "next";
import { TripWorkspace } from "@/components/trip/TripWorkspace";

export const metadata: Metadata = {
  title: "行程",
};

export default async function TripPage({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params;
  return <TripWorkspace tripId={tripId} />;
}
