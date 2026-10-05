"use client";

import { useItinerary } from "@/hooks/useItinerary";
import { dayColor, shortDate } from "@/lib/trip/format";

export function DayTabs() {
  const { days, activeDayId, setActiveDayId } = useItinerary();
  if (days.length === 0) return null;

  return (
    <div className="sticky top-0 z-20 border-b border-[#E7E0D6] bg-[#F6F1EA]">
      <div className="trip-scroll flex gap-2 overflow-x-auto px-4 py-3">
        {days.map((day) => {
          const active = day.id === activeDayId;
          const color = dayColor(day.day_index);
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => setActiveDayId(day.id)}
              aria-pressed={active}
              className="flex h-[58px] w-[76px] shrink-0 snap-start flex-col items-start justify-center rounded-[18px] border px-3 text-left"
              style={
                active
                  ? { backgroundColor: color, borderColor: color, color: "white" }
                  : { backgroundColor: "white", borderColor: "#E7E0D6", color: "#2C2824" }
              }
            >
              <span
                className="text-[10px] font-semibold tracking-[0.12em]"
                style={{ color: active ? "rgba(255,255,255,0.82)" : color }}
              >
                DAY {day.day_index}
              </span>
              <span className="text-[15px] font-semibold">{shortDate(day.date)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
