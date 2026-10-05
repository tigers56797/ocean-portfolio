"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useTripRealtime, type TripRealtimeEvent } from "@/hooks/useTripRealtime";
import { TripContext, viewFromBundle, type TripContextValue } from "@/hooks/useTrip";
import { applyTripEvent } from "@/lib/trip/apply-event";
import { eachDate, rebuildTripDays } from "@/lib/trip/format";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { clearBundle, loadWorkspace, saveBundle } from "@/lib/trip/local-db";
import { createDemoBundle } from "@/lib/trip/mock-data";
import {
  fetchMembers,
  fetchTripBundle,
  getAuthUser,
  removeTripFile,
  signOut as remoteSignOut,
  syncTripRow,
  syncTripSchedule,
  uploadTripFile,
} from "@/lib/trip/remote";
import {
  DEMO_USER_ID,
  MINA_USER_ID,
  canEditRole,
  isDemoTripId,
  resolveTripId,
  type Attachment,
  type Flight,
  type FlightDraft,
  type ImportantDraft,
  type ImportantItem,
  type ItemDraft,
  type ItineraryItem,
  type Trip,
  type TripBundle,
  type TripRole,
} from "@/lib/trip/types";

function stamp() {
  return new Date().toISOString();
}

export function TripProvider({
  tripId,
  children,
}: {
  tripId: string;
  children: ReactNode;
}) {
  const [status, setStatus] = useState<TripContextValue["status"]>("loading");
  const [error, setError] = useState<string | null>(null);
  const [bundle, setBundle] = useState<TripBundle | null>(null);
  const [activeDayId, setActiveDayId] = useState<string | null>(null);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [mode, setMode] = useState<TripContextValue["mode"]>(
    isDemoTripId(tripId) ? "demo" : "local",
  );
  const [currentUserId, setCurrentUserId] = useState(DEMO_USER_ID);
  const [loadKey, setLoadKey] = useState(0);
  const bundleRef = useRef<TripBundle | null>(null);
  const modeRef = useRef(mode);
  const userIdRef = useRef(currentUserId);
  const canEditRef = useRef(true);
  bundleRef.current = bundle;
  modeRef.current = mode;
  userIdRef.current = currentUserId;

  const applyBundle = useCallback((next: TripBundle, nextMode: TripContextValue["mode"], userId: string) => {
    modeRef.current = nextMode;
    userIdRef.current = userId;
    bundleRef.current = next;
    setMode(nextMode);
    setCurrentUserId(userId);
    setBundle(next);
    setActiveDayId((current) =>
      current && next.days.some((day) => day.id === current) ? current : (next.days[0]?.id ?? null),
    );
    setOnlineUserIds(nextMode === "demo" ? [DEMO_USER_ID, MINA_USER_ID] : [userId]);
    setError(null);
    setStatus("ready");
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
        setLoadKey((value) => value + 1);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus("loading");
      if (isDemoTripId(tripId)) {
        const next = loadWorkspace(tripId);
        if (!cancelled && next) applyBundle(next, "demo", DEMO_USER_ID);
        return;
      }

      if (!isSupabaseConfigured()) {
        const next = loadWorkspace(tripId);
        if (cancelled) return;
        if (!next) {
          setBundle(null);
          setError("找不到這個旅程");
          setStatus("error");
          return;
        }
        applyBundle(next, "local", DEMO_USER_ID);
        return;
      }

      const user = await getAuthUser();
      if (cancelled) return;
      if (!user) {
        const local = loadWorkspace(tripId);
        if (local) {
          applyBundle(local, "local", DEMO_USER_ID);
          return;
        }
        setBundle(null);
        setStatus("login");
        return;
      }

      const remote = await fetchTripBundle(resolveTripId(tripId));
      if (cancelled) return;
      if (remote) {
        applyBundle(remote, "remote", user.id);
        return;
      }

      const local = loadWorkspace(tripId);
      if (local) {
        applyBundle(local, "local", DEMO_USER_ID);
        return;
      }

      setBundle(null);
      setError("找不到這個旅程，或你還沒有加入");
      setStatus("error");
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [tripId, loadKey, applyBundle]);

  const commit = useCallback((recipe: (current: TripBundle) => TripBundle) => {
    const prev = bundleRef.current;
    if (!prev) return null;
    const drafted = recipe(prev);
    const next: TripBundle = {
      ...drafted,
      trip: { ...drafted.trip, updated_at: stamp() },
    };
    bundleRef.current = next;
    setBundle(next);
    if (modeRef.current !== "remote") {
      try {
        saveBundle(next);
      } catch {
        toast.error("這個裝置存不下更多資料");
      }
    }
    return next;
  }, []);

  const denied = useCallback(() => {
    if (canEditRef.current) return false;
    toast.error("你目前是檢視者");
    return true;
  }, []);

  const push = useCallback(
    async (
      table: "trips" | "itinerary_items" | "important_items" | "attachments" | "flights",
      action: "upsert" | "update" | "delete",
      entityId: string,
      row: object | undefined,
      logAction: "insert" | "update" | "delete",
    ) => {
      if (modeRef.current !== "remote") return true;
      const currentTripId = bundleRef.current?.trip.id;
      const userId = userIdRef.current;
      if (!currentTripId || !userId) return false;
      const message = await syncTripRow(table, action, entityId, row, {
        tripId: currentTripId,
        userId,
        action: logAction,
      });
      if (message) {
        toast.error(message);
        return false;
      }
      return true;
    },
    [],
  );

  const applyRemote = useCallback((event: TripRealtimeEvent) => {
    if (event.table === "trip_members") {
      const id = bundleRef.current?.trip.id;
      if (!id) return;
      void fetchMembers(id).then((members) => {
        if (!members) return;
        setBundle((current) => {
          if (!current || current.trip.id !== id) return current;
          const next = { ...current, members };
          bundleRef.current = next;
          return next;
        });
      });
      return;
    }

    setBundle((current) => {
      if (!current) return current;
      const next = applyTripEvent(current, event);
      bundleRef.current = next;
      return next;
    });
  }, []);

  useTripRealtime(
    mode === "remote" ? (bundle?.trip.id ?? null) : null,
    applyRemote,
    setOnlineUserIds,
  );

  const updateTrip = useCallback(
    async (
      patch: Partial<Pick<Trip, "title" | "destination" | "start_date" | "end_date">>,
    ) => {
      if (denied()) return;
      const current = bundleRef.current;
      if (!current) return;
      const title = patch.title?.trim() || current.trip.title;
      const destination = patch.destination?.trim() ?? current.trip.destination;
      const start_date = patch.start_date || current.trip.start_date;
      const end_date = patch.end_date || current.trip.end_date;
      const datesChanged =
        start_date !== current.trip.start_date || end_date !== current.trip.end_date;

      if (datesChanged) {
        if (end_date < start_date) {
          toast.error("回程要在出發之後");
          return;
        }
        const dates = eachDate(start_date, end_date);
        if (dates.length === 0) {
          toast.error("請選擇日期");
          return;
        }
        const { days, removedDayIds } = rebuildTripDays(
          current.days,
          current.trip.id,
          dates,
        );
        if (modeRef.current === "remote") {
          const message = await syncTripSchedule(
            current.trip.id,
            { title, destination, start_date, end_date },
            days,
            removedDayIds,
          );
          if (message) {
            toast.error(message);
            return;
          }
        }
        commit((snapshot) => ({
          ...snapshot,
          trip: { ...snapshot.trip, title, destination, start_date, end_date },
          days,
          items: snapshot.items.filter((item) => !removedDayIds.includes(item.day_id)),
        }));
        setActiveDayId((currentId) =>
          currentId && days.some((day) => day.id === currentId) ? currentId : (days[0]?.id ?? null),
        );
        toast.success("已更新旅程");
        return;
      }

      const ok = await push("trips", "update", current.trip.id, { title, destination }, "update");
      if (!ok) return;
      commit((snapshot) => ({
        ...snapshot,
        trip: { ...snapshot.trip, title, destination },
      }));
      toast.success("已更新旅程");
    },
    [commit, denied, push],
  );

  const saveItem = useCallback(
    async (draft: ItemDraft, id?: string) => {
      if (denied()) return;
      const current = bundleRef.current;
      if (!current) return;
      const now = stamp();
      const existing = id ? current.items.find((item) => item.id === id) : undefined;
      const row: ItineraryItem = {
        id: id ?? crypto.randomUUID(),
        trip_id: current.trip.id,
        ...draft,
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };
      const ok = await push("itinerary_items", "upsert", row.id, row, id ? "update" : "insert");
      if (!ok) return;
      commit((snapshot) => ({
        ...snapshot,
        items: existing
          ? snapshot.items.map((item) => (item.id === row.id ? row : item))
          : [...snapshot.items, row],
      }));
      toast.success(id ? "已更新行程" : "已加入行程");
    },
    [commit, denied, push],
  );

  const deleteItem = useCallback(
    async (id: string) => {
      if (denied()) return;
      const existing = bundleRef.current?.items.find((item) => item.id === id);
      if (!existing) return;
      const ok = await push("itinerary_items", "delete", id, undefined, "delete");
      if (!ok) return;
      commit((current) => ({
        ...current,
        items: current.items.filter((item) => item.id !== id),
      }));
      toast("已刪除行程", {
        action: {
          label: "復原",
          onClick: () => {
            void (async () => {
              const restored = await push("itinerary_items", "upsert", existing.id, existing, "insert");
              if (!restored) return;
              commit((current) => ({ ...current, items: [...current.items, existing] }));
            })();
          },
        },
      });
    },
    [commit, denied, push],
  );

  const saveImportant = useCallback(
    async (draft: ImportantDraft, id?: string) => {
      if (denied()) return;
      const current = bundleRef.current;
      if (!current) return;
      const now = stamp();
      const existing = id ? current.importantItems.find((item) => item.id === id) : undefined;
      const row: ImportantItem = {
        id: id ?? crypto.randomUUID(),
        trip_id: current.trip.id,
        ...draft,
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };
      const ok = await push("important_items", "upsert", row.id, row, id ? "update" : "insert");
      if (!ok) return;
      commit((snapshot) => ({
        ...snapshot,
        importantItems: existing
          ? snapshot.importantItems.map((item) => (item.id === row.id ? row : item))
          : [...snapshot.importantItems, row],
      }));
      toast.success(id ? "已更新" : "已加入");
    },
    [commit, denied, push],
  );

  const deleteImportant = useCallback(
    async (id: string) => {
      if (denied()) return;
      const existing = bundleRef.current?.importantItems.find((item) => item.id === id);
      if (!existing) return;
      const ok = await push("important_items", "delete", id, undefined, "delete");
      if (!ok) return;
      commit((current) => ({
        ...current,
        importantItems: current.importantItems.filter((item) => item.id !== id),
      }));
      toast("已刪除", {
        action: {
          label: "復原",
          onClick: () => {
            void (async () => {
              const restored = await push("important_items", "upsert", existing.id, existing, "insert");
              if (!restored) return;
              commit((current) => ({
                ...current,
                importantItems: [...current.importantItems, existing],
              }));
            })();
          },
        },
      });
    },
    [commit, denied, push],
  );

  const addAttachment = useCallback(
    async (file: File) => {
      if (denied()) return;
      if (file.size > 8 * 1024 * 1024) {
        toast.error("檔案請小於 8MB");
        return;
      }
      const current = bundleRef.current;
      if (!current) return;
      const now = stamp();
      let filePath = `local/${crypto.randomUUID()}`;
      if (modeRef.current === "remote") {
        const uploaded = await uploadTripFile(current.trip.id, userIdRef.current, file);
        if ("error" in uploaded) {
          toast.error(uploaded.error);
          return;
        }
        filePath = uploaded.path;
      }
      const created: Attachment = {
        id: crypto.randomUUID(),
        trip_id: current.trip.id,
        user_id: userIdRef.current,
        name: file.name,
        file_path: filePath,
        mime_type: file.type || "application/octet-stream",
        size_bytes: file.size,
        preview_url: URL.createObjectURL(file),
        created_at: now,
        updated_at: now,
      };
      const { preview_url: _preview, ...record } = created;
      const ok = await push("attachments", "upsert", created.id, record, "insert");
      if (!ok) {
        if (!filePath.startsWith("local/")) await removeTripFile(filePath);
        return;
      }
      commit((snapshot) => ({
        ...snapshot,
        attachments: [created, ...snapshot.attachments],
      }));
      toast.success("已加入檔案");
    },
    [commit, denied, push],
  );

  const deleteAttachment = useCallback(
    async (id: string) => {
      if (denied()) return;
      const existing = bundleRef.current?.attachments.find((item) => item.id === id);
      if (!existing) return;
      const ok = await push("attachments", "delete", id, undefined, "delete");
      if (!ok) return;
      if (modeRef.current === "remote") {
        await removeTripFile(existing.file_path);
      }
      commit((current) => ({
        ...current,
        attachments: current.attachments.filter((item) => item.id !== id),
      }));
      if (modeRef.current === "remote") {
        toast.success("已刪除檔案");
        return;
      }
      toast("已刪除檔案", {
        action: {
          label: "復原",
          onClick: () => {
            void (async () => {
              const { preview_url: _preview, ...record } = existing;
              const restored = await push("attachments", "upsert", existing.id, record, "insert");
              if (!restored) return;
              commit((current) => ({
                ...current,
                attachments: [existing, ...current.attachments],
              }));
            })();
          },
        },
      });
    },
    [commit, denied, push],
  );

  const saveFlight = useCallback(
    async (draft: FlightDraft, id?: string) => {
      if (denied()) return;
      const current = bundleRef.current;
      if (!current) return;
      const now = stamp();
      const existing = id ? current.flights.find((flight) => flight.id === id) : undefined;
      const row: Flight = {
        id: id ?? crypto.randomUUID(),
        trip_id: current.trip.id,
        ...draft,
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };
      const ok = await push(
        "flights",
        "upsert",
        row.id,
        {
          ...row,
          depart_at: row.depart_at || null,
          arrive_at: row.arrive_at || null,
        },
        id ? "update" : "insert",
      );
      if (!ok) return;
      commit((snapshot) => ({
        ...snapshot,
        flights: existing
          ? snapshot.flights.map((flight) => (flight.id === row.id ? row : flight))
          : [...snapshot.flights, row],
      }));
      toast.success(id ? "已更新航班" : "已加入航班");
    },
    [commit, denied, push],
  );

  const deleteFlight = useCallback(
    async (id: string) => {
      if (denied()) return;
      const ok = await push("flights", "delete", id, undefined, "delete");
      if (!ok) return;
      commit((current) => ({
        ...current,
        flights: current.flights.filter((flight) => flight.id !== id),
      }));
      toast.success("已刪除航班");
    },
    [commit, denied, push],
  );

  const resetDemo = useCallback(() => {
    clearBundle(resolveTripId(tripId));
    const next = createDemoBundle();
    bundleRef.current = next;
    setBundle(next);
    setActiveDayId(next.days[0]?.id ?? null);
    toast.success("已還原示範行程");
  }, [tripId]);

  const role =
    bundle?.members.find((member) => member.user_id === currentUserId)?.role ??
    (mode === "remote" ? "viewer" : "owner");
  canEditRef.current = canEditRole(role);
  const view = viewFromBundle(bundle);
  const reload = useCallback(() => setLoadKey((value) => value + 1), []);
  const signOut = useCallback(async () => {
    await remoteSignOut();
    toast.success("已登出");
  }, []);

  const setMemberRole = useCallback(
    async (memberId: string, nextRole: TripRole) => {
      if (role !== "owner" || modeRef.current !== "remote") return;
      const member = bundleRef.current?.members.find((item) => item.id === memberId);
      if (!member || member.role === "owner" || nextRole === "owner") return;
      const currentTripId = bundleRef.current?.trip.id;
      const userId = userIdRef.current;
      if (!currentTripId || !userId) return;
      const message = await syncTripRow(
        "trip_members",
        "update",
        memberId,
        { role: nextRole },
        { tripId: currentTripId, userId, action: "update" },
      );
      if (message) {
        toast.error(message);
        return;
      }
      commit((current) => ({
        ...current,
        members: current.members.map((item) =>
          item.id === memberId ? { ...item, role: nextRole } : item,
        ),
      }));
      toast.success("已更新權限");
    },
    [commit, role],
  );

  const removeMember = useCallback(
    async (memberId: string) => {
      const member = bundleRef.current?.members.find((item) => item.id === memberId);
      const currentTripId = bundleRef.current?.trip.id;
      const userId = userIdRef.current;
      if (!member || !currentTripId || !userId || modeRef.current !== "remote") return null;
      const removingSelf = member.user_id === userId;
      if (member.role === "owner") {
        toast.error("擁有者不能從這裡離開");
        return null;
      }
      if (!removingSelf && role !== "owner") return null;
      const message = await syncTripRow(
        "trip_members",
        "delete",
        memberId,
        undefined,
        { tripId: currentTripId, userId, action: "delete" },
      );
      if (message) {
        toast.error(message);
        return null;
      }
      commit((current) => ({
        ...current,
        members: current.members.filter((item) => item.id !== memberId),
      }));
      toast.success(removingSelf ? "已離開旅程" : "已移除成員");
      return removingSelf ? "left" : "removed";
    },
    [commit, role],
  );

  const value: TripContextValue = {
    status,
    error,
    mode,
    routeId: tripId,
    ...view,
    activeDayId,
    setActiveDayId,
    onlineUserIds,
    currentUserId,
    role,
    canEdit: canEditRole(role),
    updateTrip,
    saveItem,
    deleteItem,
    saveImportant,
    deleteImportant,
    addAttachment,
    deleteAttachment,
    saveFlight,
    deleteFlight,
    resetDemo,
    reload,
    signOut,
    setMemberRole,
    removeMember,
  };

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}
