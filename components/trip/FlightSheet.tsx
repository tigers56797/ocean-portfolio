"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/trip/ui";
import { useTrip } from "@/hooks/useTrip";
import { formatClock, fromDatetimeLocal, toDatetimeLocal } from "@/lib/trip/format";
import type { FlightDraft } from "@/lib/trip/types";

const emptyDraft = (): FlightDraft => ({
  airline: "",
  flight_number: "",
  depart_airport: "",
  arrive_airport: "",
  depart_at: "",
  arrive_at: "",
  note: "",
});

export function FlightSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { flights, canEdit, saveFlight, deleteFlight } = useTrip();
  const [editingId, setEditingId] = useState<string | null>(flights[0]?.id ?? null);
  const [draft, setDraft] = useState<FlightDraft>(emptyDraft);

  function load(id: string | null) {
    const flight = flights.find((item) => item.id === id);
    setEditingId(flight?.id ?? null);
    setDraft(
      flight
        ? {
            airline: flight.airline,
            flight_number: flight.flight_number,
            depart_airport: flight.depart_airport,
            arrive_airport: flight.arrive_airport,
            depart_at: toDatetimeLocal(flight.depart_at),
            arrive_at: toDatetimeLocal(flight.arrive_at),
            note: flight.note,
          }
        : emptyDraft(),
    );
  }

  function handleOpen(next: boolean) {
    if (next) load(flights[0]?.id ?? null);
    onOpenChange(next);
  }

  function update<K extends keyof FlightDraft>(key: K, value: FlightDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function save() {
    if (!draft.flight_number.trim() && !draft.airline.trim()) {
      toast.error("請填航班號碼或航空公司");
      return;
    }
    saveFlight(
      {
        ...draft,
        airline: draft.airline.trim(),
        flight_number: draft.flight_number.trim().toUpperCase(),
        depart_airport: draft.depart_airport.trim().toUpperCase(),
        arrive_airport: draft.arrive_airport.trim().toUpperCase(),
        depart_at: fromDatetimeLocal(draft.depart_at),
        arrive_at: fromDatetimeLocal(draft.arrive_at),
        note: draft.note.trim(),
      },
      editingId ?? undefined,
    );
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpen}>
      <SheetContent title="航班" description="出發倒數會用最早的一班計算">
        {flights.length > 0 ? (
          <div className="mb-4 flex gap-2 overflow-x-auto trip-scroll">
            {flights.map((flight) => (
              <button
                key={flight.id}
                type="button"
                onClick={() => load(flight.id)}
                className={`shrink-0 rounded-2xl border px-3 py-2 text-left text-sm ${
                  editingId === flight.id
                    ? "border-[#E36A45] bg-[#FDE8E1] text-[#9C3D24]"
                    : "border-[#E7E0D6] bg-white"
                }`}
              >
                <span className="block font-semibold">{flight.flight_number || "航班"}</span>
                <span className="text-[12px] text-[#8A8178]">
                  {flight.depart_airport} → {flight.arrive_airport}
                  {flight.depart_at ? ` · ${formatClock(flight.depart_at)}` : ""}
                </span>
              </button>
            ))}
          </div>
        ) : null}

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="航空公司">
              <Input
                value={draft.airline}
                onChange={(event) => update("airline", event.target.value)}
                placeholder="長榮航空"
                disabled={!canEdit}
              />
            </Field>
            <Field label="航班號碼">
              <Input
                value={draft.flight_number}
                onChange={(event) => update("flight_number", event.target.value)}
                placeholder="BR168"
                disabled={!canEdit}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="出發">
              <Input
                value={draft.depart_airport}
                onChange={(event) => update("depart_airport", event.target.value)}
                placeholder="TPE"
                disabled={!canEdit}
              />
            </Field>
            <Field label="抵達">
              <Input
                value={draft.arrive_airport}
                onChange={(event) => update("arrive_airport", event.target.value)}
                placeholder="PUS"
                disabled={!canEdit}
              />
            </Field>
          </div>
          <Field label="起飛">
            <Input
              type="datetime-local"
              value={draft.depart_at}
              onChange={(event) => update("depart_at", event.target.value)}
              disabled={!canEdit}
            />
          </Field>
          <Field label="降落">
            <Input
              type="datetime-local"
              value={draft.arrive_at}
              onChange={(event) => update("arrive_at", event.target.value)}
              disabled={!canEdit}
            />
          </Field>
          <Field label="備註">
            <Textarea
              value={draft.note}
              onChange={(event) => update("note", event.target.value)}
              placeholder="航廈、行李、集合時間"
              disabled={!canEdit}
            />
          </Field>
          {canEdit ? (
            <div className="space-y-2">
              <Button type="submit" className="w-full">
                儲存
              </Button>
              {editingId ? (
                <Button
                  type="button"
                  variant="danger"
                  className="w-full"
                  onClick={() => {
                    deleteFlight(editingId);
                    onOpenChange(false);
                  }}
                >
                  刪除航班
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => load(null)}
              >
                新增另一班
              </Button>
            </div>
          ) : null}
        </form>
      </SheetContent>
    </Sheet>
  );
}
