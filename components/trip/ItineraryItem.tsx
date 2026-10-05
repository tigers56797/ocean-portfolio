"use client";

import {
  BedDouble,
  Camera,
  MapPin,
  Pencil,
  Plane,
  StickyNote,
  TrainFront,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { useTrip } from "@/hooks/useTrip";
import { dayColor } from "@/lib/trip/format";
import { mapsLink } from "@/lib/maps";
import type { ItemType, ItineraryItem as ItineraryItemData } from "@/lib/trip/types";
import type { LucideIcon } from "lucide-react";

const icons: Record<ItemType, LucideIcon> = {
  transport: TrainFront,
  food: UtensilsCrossed,
  activity: Camera,
  stay: BedDouble,
  flight: Plane,
  other: StickyNote,
};

export function ItineraryItem({
  item,
  dayIndex,
  isLast,
  onEdit,
}: {
  item: ItineraryItemData;
  dayIndex: number;
  isLast: boolean;
  onEdit: (item: ItineraryItemData) => void;
}) {
  const { canEdit, deleteItem } = useTrip();
  const color = dayColor(dayIndex);
  const Icon = icons[item.item_type];

  function openMaps() {
    const url = mapsLink(item.maps_url, item.location, item.title);
    if (!url) {
      toast("請先填地點");
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <li className="grid grid-cols-[52px_20px_minmax(0,1fr)] gap-2">
      <time className="pt-3 text-right text-[13px] font-semibold text-[#6F6760] tabular-nums">
        {item.time}
      </time>
      <div className="relative flex justify-center">
        {isLast ? null : (
          <span
            className="absolute top-5 bottom-0 w-px"
            style={{ backgroundColor: `${color}55` }}
          />
        )}
        <span
          className="relative z-10 mt-4 size-2.5 rounded-full ring-4 ring-[#F6F1EA]"
          style={{ backgroundColor: color }}
        />
      </div>
      <article className="mb-3 rounded-[22px] border border-[#E7E0D6] bg-white p-3.5 shadow-[0_8px_24px_rgba(80,56,36,0.05)]">
        <div className="flex items-start gap-3">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-2xl"
            style={{ backgroundColor: `${color}18`, color }}
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="pt-0.5 leading-snug font-semibold">{item.title}</h3>
              <div className="flex shrink-0">
                {canEdit ? (
                  <>
                    <IconButton label={`編輯${item.title}`} onClick={() => onEdit(item)}>
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton label={`刪除${item.title}`} onClick={() => deleteItem(item.id)}>
                      <Trash2 className="size-4" />
                    </IconButton>
                  </>
                ) : null}
              </div>
            </div>
            {item.location ? (
              <p className="mt-0.5 text-sm text-[#8A8178]">{item.location}</p>
            ) : null}
            {item.note ? (
              <p className="mt-1.5 text-sm leading-relaxed text-[#6F6760]">{item.note}</p>
            ) : null}
            <button
              type="button"
              onClick={openMaps}
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#F6F1EA] px-3 text-[13px] font-semibold text-[#2C2824]"
            >
              <MapPin className="size-4 text-[#E36A45]" />
              Google Maps
            </button>
          </div>
        </div>
      </article>
    </li>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-8 place-items-center rounded-full text-[#8A8178] hover:bg-[#F6F1EA] hover:text-[#2C2824]"
    >
      {children}
    </button>
  );
}
