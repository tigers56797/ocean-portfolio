"use client";

import { Attachments } from "@/components/trip/Attachments";
import { ImportantItems } from "@/components/trip/ImportantItems";

export function QuickAccess() {
  return (
    <section className="mt-6 space-y-5 px-4">
      <ImportantItems />
      <Attachments />
    </section>
  );
}
