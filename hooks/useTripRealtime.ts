"use client";

import { useEffect, useRef, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getAuthUser } from "@/lib/trip/remote";

export type RealtimeTable =
  | "itinerary_items"
  | "important_items"
  | "attachments"
  | "flights"
  | "trip_members";

export type TripRealtimeEvent = {
  table: RealtimeTable;
  event: "INSERT" | "UPDATE" | "DELETE";
  row: Record<string, unknown>;
  oldRow?: Record<string, unknown>;
};

const TABLES: RealtimeTable[] = [
  "itinerary_items",
  "important_items",
  "attachments",
  "flights",
  "trip_members",
];

export function useTripRealtime(
  tripId: string | null,
  onEvent: (event: TripRealtimeEvent) => void,
  onPresence?: (userIds: string[]) => void,
) {
  const onEventRef = useRef(onEvent);
  const onPresenceRef = useRef(onPresence);
  onEventRef.current = onEvent;
  onPresenceRef.current = onPresence;
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!tripId || !isSupabaseConfigured()) return;
    const supabase = createClient();
    if (!supabase) return;

    let active = true;
    const channel = supabase.channel(`trip:${tripId}`, {
      config: { presence: { key: tripId } },
    });

    for (const table of TABLES) {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: `trip_id=eq.${tripId}` },
        (payload) => {
          const eventType = payload.eventType;
          if (eventType !== "INSERT" && eventType !== "UPDATE" && eventType !== "DELETE") return;
          onEventRef.current({
            table,
            event: eventType,
            row: (payload.new ?? {}) as Record<string, unknown>,
            oldRow: (payload.old ?? {}) as Record<string, unknown>,
          });
        },
      );
    }

    channel.on("presence", { event: "sync" }, () => {
      const ids = new Set<string>();
      for (const entries of Object.values(channel.presenceState())) {
        for (const entry of entries) {
          const userId = (entry as { user_id?: string }).user_id;
          if (userId) ids.add(userId);
        }
      }
      if (ids.size > 0) onPresenceRef.current?.([...ids]);
    });

    channel.subscribe(async (status) => {
      if (!active || status !== "SUBSCRIBED") return;
      setConnected(true);
      const user = await getAuthUser();
      if (!active || !user) return;
      await channel.track({ user_id: user.id });
    });

    return () => {
      active = false;
      setConnected(false);
      void supabase.removeChannel(channel);
    };
  }, [tripId]);

  return { connected };
}
