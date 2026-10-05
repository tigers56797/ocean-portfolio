"use client";

import { useTrip } from "@/hooks/useTrip";

export function useItinerary() {
  const trip = useTrip();
  const day =
    trip.days.find((item) => item.id === trip.activeDayId) ?? trip.days[0] ?? null;
  const dayItems = trip.items
    .filter((item) => item.day_id === day?.id)
    .slice()
    .sort((a, b) => a.time.localeCompare(b.time) || a.created_at.localeCompare(b.created_at));

  return {
    days: trip.days,
    day,
    dayItems,
    activeDayId: day?.id ?? null,
    setActiveDayId: trip.setActiveDayId,
    canEdit: trip.canEdit,
  };
}
