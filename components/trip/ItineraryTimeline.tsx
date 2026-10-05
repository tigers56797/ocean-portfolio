"use client";

import { Button } from "@/components/ui/button";
import { ItineraryItem } from "@/components/trip/ItineraryItem";
import { useItinerary } from "@/hooks/useItinerary";
import type { ItineraryItem as ItineraryItemData } from "@/lib/trip/types";

export function ItineraryTimeline({
  onCreate,
  onEdit,
}: {
  onCreate: () => void;
  onEdit: (item: ItineraryItemData) => void;
}) {
  const { day, dayItems, canEdit } = useItinerary();
  if (!day) return null;

  if (dayItems.length === 0) {
    return (
      <div className="mx-4 rounded-[22px] border border-dashed border-[#E0D8CC] bg-white/70 px-4 py-10 text-center">
        <p className="font-medium">這一天還沒有行程</p>
        <p className="mt-1 text-sm text-[#8A8178]">從早餐、移動到看海，都可以先記下來。</p>
        {canEdit ? (
          <Button type="button" className="mt-4" onClick={onCreate}>
            新增行程
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <ol className="px-4">
      {dayItems.map((item, index) => (
        <ItineraryItem
          key={item.id}
          item={item}
          dayIndex={day.day_index}
          isLast={index === dayItems.length - 1}
          onEdit={onEdit}
        />
      ))}
    </ol>
  );
}
