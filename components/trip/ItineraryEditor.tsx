"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/trip/ui";
import { useTrip } from "@/hooks/useTrip";
import { itemTypeLabel } from "@/lib/trip/format";
import type { ItemDraft, ItemType, ItineraryItem } from "@/lib/trip/types";

const types: ItemType[] = ["transport", "food", "activity", "stay", "flight", "other"];

function fromItem(item: ItineraryItem | null, dayId: string): ItemDraft {
  if (!item) {
    return {
      day_id: dayId,
      time: "09:00",
      item_type: "activity",
      title: "",
      location: "",
      maps_url: "",
      note: "",
    };
  }
  return {
    day_id: item.day_id,
    time: item.time,
    item_type: item.item_type,
    title: item.title,
    location: item.location,
    maps_url: item.maps_url,
    note: item.note,
  };
}

export function ItineraryEditor({
  open,
  onOpenChange,
  dayId,
  item,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dayId: string | null;
  item: ItineraryItem | null;
}) {
  const { saveItem, deleteItem } = useTrip();
  const [draft, setDraft] = useState<ItemDraft>(() => fromItem(item, dayId ?? ""));

  useEffect(() => {
    if (open) setDraft(fromItem(item, dayId ?? ""));
  }, [open, item, dayId]);

  function update<K extends keyof ItemDraft>(key: K, value: ItemDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function save() {
    if (!draft.title.trim()) {
      toast.error("請填名稱");
      return;
    }
    if (!draft.day_id) {
      toast.error("請先選擇一天");
      return;
    }
    saveItem(
      {
        ...draft,
        title: draft.title.trim(),
        location: draft.location.trim(),
        maps_url: draft.maps_url.trim(),
        note: draft.note.trim(),
        time: draft.time || "09:00",
      },
      item?.id,
    );
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent title={item ? "編輯行程" : "新增行程"}>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <Field label="時間">
            <Input
              type="time"
              value={draft.time}
              onChange={(event) => update("time", event.target.value)}
            />
          </Field>
          <div>
            <p className="mb-1.5 text-[13px] font-medium text-[#6F6760]">類型</p>
            <div className="flex flex-wrap gap-2">
              {types.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => update("item_type", type)}
                  className={`h-9 rounded-full px-3 text-sm font-medium ${
                    draft.item_type === type
                      ? "bg-[#E36A45] text-white"
                      : "bg-[#F6F1EA] text-[#6F6760]"
                  }`}
                >
                  {itemTypeLabel(type)}
                </button>
              ))}
            </div>
          </div>
          <Field label="名稱">
            <Input
              value={draft.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="豬肉湯飯"
            />
          </Field>
          <Field label="地點">
            <Input
              value={draft.location}
              onChange={(event) => update("location", event.target.value)}
              placeholder="松亭3代豬肉湯飯"
            />
          </Field>
          <Field label="Google Maps URL">
            <Input
              value={draft.maps_url}
              onChange={(event) => update("maps_url", event.target.value)}
              placeholder="https://www.google.com/maps/..."
              inputMode="url"
            />
          </Field>
          <Field label="備註">
            <Textarea
              value={draft.note}
              onChange={(event) => update("note", event.target.value)}
              placeholder="營業時間、預約、怎麼去"
            />
          </Field>
          <Button type="submit" className="w-full">
            儲存
          </Button>
          {item ? (
            <Button
              type="button"
              variant="danger"
              className="w-full"
              onClick={() => {
                deleteItem(item.id);
                onOpenChange(false);
              }}
            >
              刪除行程
            </Button>
          ) : null}
        </form>
      </SheetContent>
    </Sheet>
  );
}
