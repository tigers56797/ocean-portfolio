"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useState } from "react";
import { AuthPanel } from "@/components/trip/AuthPanel";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { joinTrip } from "@/lib/trip/remote";
import { resolveTripId } from "@/lib/trip/types";
import { toast } from "sonner";
import { DayTabs } from "@/components/trip/DayTabs";
import { ItineraryEditor } from "@/components/trip/ItineraryEditor";
import { ItineraryTimeline } from "@/components/trip/ItineraryTimeline";
import { QuickAccess } from "@/components/trip/QuickAccess";
import { TripCountdown } from "@/components/trip/TripCountdown";
import { TripHeader } from "@/components/trip/TripHeader";
import { TripProvider } from "@/components/trip/TripProvider";
import { useItinerary } from "@/hooks/useItinerary";
import { useTrip } from "@/hooks/useTrip";
import type { ItineraryItem } from "@/lib/trip/types";

export function TripWorkspace({ tripId }: { tripId: string }) {
  return (
    <TripProvider tripId={tripId}>
      <Workspace />
    </TripProvider>
  );
}

function Workspace() {
  const { status, error, canEdit, routeId, reload } = useTrip();
  const { activeDayId } = useItinerary();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<ItineraryItem | null>(null);
  const [joining, setJoining] = useState(false);

  if (status === "loading") return <TripSkeleton />;
  if (status === "login") {
    return (
      <div className="flex min-h-dvh items-center px-4 py-10">
        <div className="w-full">
          <AuthPanel nextPath={`/trip/${routeId}`} />
          <Button asChild variant="ghost" className="mt-3 w-full">
            <Link href="/trip">回到旅程列表</Link>
          </Button>
        </div>
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <p className="text-lg font-semibold">{error ?? "無法打開旅程"}</p>
        <p className="mt-2 text-sm text-[#8A8178]">
          {isSupabaseConfigured()
            ? "如果這是旅伴分享的連結，加入後就能一起編。"
            : "這個連結沒有對應的行程。"}
        </p>
        {isSupabaseConfigured() ? (
          <Button
            type="button"
            className="mt-5"
            disabled={joining}
            onClick={() => {
              setJoining(true);
              void joinTrip(resolveTripId(routeId)).then((message) => {
                setJoining(false);
                if (message) {
                  toast.error(message);
                  return;
                }
                toast.success("已加入旅程");
                reload();
              });
            }}
          >
            {joining ? "加入中" : "加入旅程"}
          </Button>
        ) : null}
        <Button asChild variant="ghost" className="mt-3">
          <Link href="/trip">回到旅程列表</Link>
        </Button>
      </div>
    );
  }

  function openCreate() {
    setEditing(null);
    setEditorOpen(true);
  }

  return (
    <div className="pb-32">
      <TripHeader />
      <TripCountdown />
      <QuickAccess />
      <div className="mt-4">
        <DayTabs />
      </div>
      <div className="mt-4">
        <ItineraryTimeline
          onCreate={openCreate}
          onEdit={(item) => {
            setEditing(item);
            setEditorOpen(true);
          }}
        />
      </div>
      {canEdit ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
          <div className="mx-auto flex w-full max-w-[900px] justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Button
              type="button"
              className="pointer-events-auto h-[52px] rounded-full px-6"
              onClick={openCreate}
            >
              <Plus className="size-5" />
              新增行程
            </Button>
          </div>
        </div>
      ) : null}
      <ItineraryEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        dayId={activeDayId}
        item={editing}
      />
    </div>
  );
}

function TripSkeleton() {
  return (
    <div className="animate-pulse px-4 pt-6" aria-busy="true" aria-label="正在打開旅程">
      <div className="h-3 w-12 rounded-full bg-[#E7E0D6]" />
      <div className="mt-3 h-8 w-48 rounded-xl bg-[#E7E0D6]" />
      <div className="mt-4 h-8 w-40 rounded-full bg-[#E7E0D6]" />
      <div className="mt-5 h-36 rounded-[22px] bg-white" />
      <div className="mt-5 h-28 rounded-[22px] bg-white" />
      <div className="mt-5 flex gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-[58px] w-[76px] rounded-[18px] bg-white" />
        ))}
      </div>
    </div>
  );
}
