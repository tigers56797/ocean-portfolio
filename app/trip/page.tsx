import type { Metadata } from "next";
import { TripHome } from "@/components/trip/TripHome";

export const metadata: Metadata = {
  title: "我的旅程",
};

export default function TripIndexPage() {
  return <TripHome />;
}
