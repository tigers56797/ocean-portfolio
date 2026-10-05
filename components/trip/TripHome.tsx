"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthPanel } from "@/components/trip/AuthPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Field } from "@/components/trip/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { addDays, eachDate, shortDate } from "@/lib/trip/format";
import { listLocalTrips, saveBundle, clearBundle, type TripSummary } from "@/lib/trip/local-db";
import { createEmptyBundle } from "@/lib/trip/mock-data";
import { createRemoteTrip, deleteRemoteTrip, listRemoteTrips, signOut } from "@/lib/trip/remote";
import { DEMO_TRIP_ID, isDemoTripId } from "@/lib/trip/types";
import { SwipeTripCard } from "@/components/trip/SwipeTripCard";

export function TripHome() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [remoteTrips, setRemoteTrips] = useState<TripSummary[]>([]);
  const [email, setEmail] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState<TripSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      setTrips(listLocalTrips());
      if (!configured) return;
      const supabase = createClient();
      const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
      if (cancelled) return;
      setEmail(data.user?.email ?? null);
      setRemoteTrips(data.user ? await listRemoteTrips() : []);
    }

    void refresh();
    setStartDate(addDays(14));
    setEndDate(addDays(18));
    const supabase = createClient();
    const subscription = supabase?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") void refresh();
    });

    return () => {
      cancelled = true;
      subscription?.data.subscription.unsubscribe();
    };
  }, [configured]);

  async function createTrip() {
    if (!title.trim()) {
      toast.error("請填旅程名稱");
      return;
    }
    if (endDate < startDate) {
      toast.error("回程要在出發之後");
      return;
    }
    const days = eachDate(startDate, endDate);
    if (days.length === 0) {
      toast.error("請選擇日期");
      return;
    }

    if (configured && email) {
      setPending(true);
      const result = await createRemoteTrip({
        title,
        destination,
        start_date: startDate,
        end_date: endDate,
      });
      setPending(false);
      if ("error" in result) {
        toast.error(result.error);
        return;
      }
      router.push(`/trip/${result.id}`);
      return;
    }

    const bundle = createEmptyBundle({
      title,
      destination,
      start_date: startDate,
      end_date: endDate,
    });
    saveBundle(bundle);
    router.push(`/trip/${bundle.trip.id}`);
  }

  function startCreate() {
    if (configured && !email) {
      setAuthOpen(true);
      return;
    }
    setOpen(true);
  }

  async function confirmDelete() {
    if (!confirming) return;
    setDeleting(true);
    const trip = confirming;
    const isRemote = remoteTrips.some((item) => item.id === trip.id);
    if (isDemoTripId(trip.id)) {
      clearBundle(trip.id);
      setDeleting(false);
      setConfirming(null);
      toast.success("已還原示範行程");
      return;
    }
    if (isRemote) {
      const message = await deleteRemoteTrip(trip.id);
      if (message) {
        setDeleting(false);
        toast.error(message);
        return;
      }
      setRemoteTrips((current) => current.filter((item) => item.id !== trip.id));
    }
    clearBundle(trip.id);
    setTrips(listLocalTrips());
    setDeleting(false);
    setConfirming(null);
    toast.success("已刪除旅程");
  }

  return (
    <div className="px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-16">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.16em] text-[#E36A45]">TRIP</p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-tight">我的旅程</h1>
          <p className="mt-2 text-sm text-[#8A8178]">和旅伴一起排行程、放機票、看倒數。</p>
        </div>
        {email ? (
          <button
            type="button"
            className="pt-1 text-[13px] font-medium text-[#8A8178]"
            onClick={() => void signOut()}
          >
            登出
          </button>
        ) : null}
      </div>

      {configured && !email ? (
        <div className="mt-5">
          <AuthPanel nextPath="/trip" />
        </div>
      ) : null}

      <div className="mt-6">
        <SwipeTripCard
          href="/trip/demo"
          onDelete={() =>
            setConfirming({
              id: DEMO_TRIP_ID,
              title: "釜山五天四夜",
              destination: "韓國釜山",
              start_date: "2026-10-18",
              end_date: "2026-10-22",
            })
          }
        >
          <p className="text-[12px] font-semibold text-[#E36A45]">示範</p>
          <p className="mt-1 text-lg font-semibold">釜山五天四夜</p>
          <p className="mt-1 text-sm text-[#8A8178]">10/18 – 10/22 · 韓國釜山 · 3 位旅伴</p>
        </SwipeTripCard>
      </div>

      {remoteTrips.length > 0 ? (
        <TripList title="雲端旅程" trips={remoteTrips} onDelete={setConfirming} />
      ) : null}
      {trips.length > 0 ? (
        <TripList title="這台裝置上的旅程" trips={trips} onDelete={setConfirming} />
      ) : null}

      <Button type="button" className="mt-6 w-full" onClick={startCreate}>
        <Plus className="size-5" />
        {configured && !email ? "登入後建立旅程" : "建立旅程"}
      </Button>
      {email ? <p className="mt-2 text-center text-[13px] text-[#8A8178]">{email}</p> : null}

      <Sheet open={authOpen} onOpenChange={setAuthOpen}>
        <SheetContent title="登入">
          <AuthPanel nextPath="/trip" />
        </SheetContent>
      </Sheet>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent title="建立旅程">
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void createTrip();
            }}
          >
            <Field label="名稱">
              <Input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="釜山五天四夜"
              />
            </Field>
            <Field label="目的地">
              <Input
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder="韓國釜山"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="出發">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </Field>
              <Field label="回程">
                <Input
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </Field>
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "建立中" : "建立"}
            </Button>
          </form>
        </SheetContent>
      </Sheet>

      <Sheet open={Boolean(confirming)} onOpenChange={(next) => !next && !deleting && setConfirming(null)}>
        <SheetContent
          title="刪除旅程"
          description={
            confirming
              ? isDemoTripId(confirming.id)
                ? `要還原「${confirming.title}」嗎？本機修改會消失。`
                : `要刪除「${confirming.title}」嗎？刪除後無法復原。`
              : undefined
          }
        >
          <div className="space-y-2">
            <Button
              type="button"
              variant="danger"
              className="w-full"
              disabled={deleting}
              onClick={() => void confirmDelete()}
            >
              {deleting ? "刪除中" : isDemoTripId(confirming?.id ?? "") ? "還原" : "刪除"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              disabled={deleting}
              onClick={() => setConfirming(null)}
            >
              取消
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function TripList({
  title,
  trips,
  onDelete,
}: {
  title: string;
  trips: TripSummary[];
  onDelete: (trip: TripSummary) => void;
}) {
  return (
    <div className="mt-6">
      <h2 className="mb-2.5 px-1 text-[15px] font-semibold">{title}</h2>
      <div className="space-y-3">
        {trips.map((trip) => (
          <SwipeTripCard key={trip.id} href={`/trip/${trip.id}`} onDelete={() => onDelete(trip)}>
            <p className="text-lg font-semibold">{trip.title}</p>
            <p className="mt-1 text-sm text-[#8A8178]">
              {shortDate(trip.start_date)} – {shortDate(trip.end_date)}
              {trip.destination ? ` · ${trip.destination}` : ""}
            </p>
          </SwipeTripCard>
        ))}
      </div>
    </div>
  );
}
