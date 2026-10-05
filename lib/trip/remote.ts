import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { eachDate } from "@/lib/trip/format";
import type { TripSummary } from "@/lib/trip/local-db";
import type {
  Attachment,
  Flight,
  ImportantItem,
  ItineraryItem,
  Trip,
  TripBundle,
  TripDay,
  TripMember,
  TripRole,
} from "@/lib/trip/types";

type ProfileRow = {
  display_name: string | null;
  avatar_url: string | null;
  email: string | null;
};

function friendly(message: string) {
  if (/row-level security/i.test(message)) return "沒有權限修改";
  if (/jwt|session/i.test(message)) return "請重新登入";
  return "儲存失敗，請再試一次";
}

function asOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function text(value: string | null | undefined) {
  return value ?? "";
}

export function displayNameOf(user: User) {
  const metadata = user.user_metadata?.display_name ?? user.user_metadata?.full_name;
  if (typeof metadata === "string" && metadata.trim()) return metadata.trim();
  return user.email?.split("@")[0] || "我";
}

export async function getAuthUser() {
  const supabase = createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user;
}

async function ensureProfile(user: User) {
  const supabase = createClient();
  if (!supabase) return;
  const { data } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (data) return;
  await supabase.from("profiles").insert({
    id: user.id,
    email: user.email,
    display_name: displayNameOf(user),
  });
}

function mapTrip(row: Trip & { destination?: string | null }): Trip {
  return {
    id: row.id,
    title: row.title,
    destination: text(row.destination),
    start_date: String(row.start_date).slice(0, 10),
    end_date: String(row.end_date).slice(0, 10),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapMember(row: {
  id: string;
  trip_id: string;
  user_id: string;
  role: TripRole;
  created_at: string;
  updated_at: string;
  profiles?: ProfileRow | ProfileRow[] | null;
}): TripMember {
  const profile = asOne(row.profiles);
  return {
    id: row.id,
    trip_id: row.trip_id,
    user_id: row.user_id,
    role: row.role,
    display_name: profile?.display_name || "旅伴",
    avatar_url: profile?.avatar_url ?? null,
    email: profile?.email ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function fetchTripBundle(tripId: string): Promise<TripBundle | null> {
  const supabase = createClient();
  if (!supabase) return null;

  const tripResult = await supabase.from("trips").select("*").eq("id", tripId).maybeSingle();
  if (tripResult.error || !tripResult.data) return null;

  const [members, days, items, importantItems, attachments, flights] = await Promise.all([
    supabase
      .from("trip_members")
      .select("id, trip_id, user_id, role, created_at, updated_at, profiles(display_name, avatar_url, email)")
      .eq("trip_id", tripId),
    supabase.from("trip_days").select("*").eq("trip_id", tripId).order("day_index"),
    supabase.from("itinerary_items").select("*").eq("trip_id", tripId),
    supabase.from("important_items").select("*").eq("trip_id", tripId),
    supabase.from("attachments").select("*").eq("trip_id", tripId).order("created_at", { ascending: false }),
    supabase.from("flights").select("*").eq("trip_id", tripId),
  ]);

  return {
    trip: mapTrip(tripResult.data),
    members: ((members.data ?? []) as Parameters<typeof mapMember>[0][]).map(mapMember),
    days: ((days.data ?? []) as TripDay[]).map((day) => ({
      ...day,
      date: String(day.date).slice(0, 10),
    })),
    items: ((items.data ?? []) as ItineraryItem[]).map((item) => ({
      ...item,
      location: text(item.location),
      maps_url: text(item.maps_url),
      note: text(item.note),
    })),
    importantItems: ((importantItems.data ?? []) as ImportantItem[]).map((item) => ({
      ...item,
      note: text(item.note),
      url: text(item.url),
    })),
    attachments: (attachments.data ?? []) as Attachment[],
    flights: ((flights.data ?? []) as Flight[]).map((flight) => ({
      ...flight,
      airline: text(flight.airline),
      flight_number: text(flight.flight_number),
      depart_airport: text(flight.depart_airport),
      arrive_airport: text(flight.arrive_airport),
      depart_at: flight.depart_at ?? "",
      arrive_at: flight.arrive_at ?? "",
      note: text(flight.note),
    })),
  };
}

export async function fetchMembers(tripId: string) {
  const supabase = createClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("trip_members")
    .select("id, trip_id, user_id, role, created_at, updated_at, profiles(display_name, avatar_url, email)")
    .eq("trip_id", tripId);
  if (error || !data) return null;
  return (data as Parameters<typeof mapMember>[0][]).map(mapMember);
}

export async function joinTrip(tripId: string) {
  const supabase = createClient();
  if (!supabase) return "尚未連接 Supabase";
  const { error } = await supabase.rpc("join_trip", { tid: tripId });
  if (!error) return null;
  if (/trip not found/i.test(error.message)) return "找不到這個旅程";
  if (/login required/i.test(error.message)) return "請先登入";
  return friendly(error.message);
}

export async function uploadTripFile(tripId: string, userId: string, file: File) {
  const supabase = createClient();
  if (!supabase) return { error: "尚未連接 Supabase" };
  const safeName = file.name.replace(/[^\w.\-]+/g, "_");
  const path = `${tripId}/${userId}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from("trip-attachments").upload(path, file, {
    contentType: file.type || undefined,
    upsert: false,
  });
  if (error) return { error: friendly(error.message) };
  return { path };
}

export async function signedAttachmentUrl(path: string) {
  const supabase = createClient();
  if (!supabase || !path || path.startsWith("local/")) return null;
  const { data, error } = await supabase.storage.from("trip-attachments").createSignedUrl(path, 60 * 60);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export async function removeTripFile(path: string) {
  const supabase = createClient();
  if (!supabase || !path || path.startsWith("local/")) return;
  await supabase.storage.from("trip-attachments").remove([path]);
}

export async function listRemoteTrips(): Promise<TripSummary[]> {
  const supabase = createClient();
  const user = await getAuthUser();
  if (!supabase || !user) return [];

  const { data, error } = await supabase
    .from("trip_members")
    .select("trips(id, title, destination, start_date, end_date)")
    .eq("user_id", user.id);

  if (error || !data) return [];

  return data
    .map((row) => asOne(row.trips as TripSummary | TripSummary[] | null))
    .filter((trip): trip is TripSummary => Boolean(trip))
    .map((trip) => ({
      ...trip,
      start_date: String(trip.start_date).slice(0, 10),
      end_date: String(trip.end_date).slice(0, 10),
      destination: text(trip.destination),
    }))
    .sort((a, b) => a.start_date.localeCompare(b.start_date));
}

export async function createRemoteTrip(input: {
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
}): Promise<{ id: string } | { error: string }> {
  const supabase = createClient();
  const user = await getAuthUser();
  if (!supabase || !user) return { error: "請先登入" };

  await ensureProfile(user);
  const dates = eachDate(input.start_date, input.end_date);
  if (dates.length === 0) return { error: "請選擇日期" };

  const tripId = crypto.randomUUID();
  const now = new Date().toISOString();
  const { error: tripError } = await supabase.from("trips").insert({
    id: tripId,
    owner_id: user.id,
    title: input.title.trim(),
    destination: input.destination.trim(),
    start_date: dates[0],
    end_date: dates[dates.length - 1],
  });
  if (tripError) return { error: friendly(tripError.message) };

  const { error: memberError } = await supabase.from("trip_members").insert({
    id: crypto.randomUUID(),
    trip_id: tripId,
    user_id: user.id,
    role: "owner",
  });
  if (memberError) return { error: friendly(memberError.message) };

  const { error: dayError } = await supabase.from("trip_days").insert(
    dates.map((date, index) => ({
      id: crypto.randomUUID(),
      trip_id: tripId,
      day_index: index + 1,
      date,
      created_at: now,
    })),
  );
  if (dayError) {
    await supabase.from("trips").delete().eq("id", tripId);
    return { error: friendly(dayError.message) };
  }

  return { id: tripId };
}

export async function deleteRemoteTrip(tripId: string) {
  const supabase = createClient();
  if (!supabase) return "尚未連接 Supabase";
  const { error } = await supabase.from("trips").delete().eq("id", tripId);
  if (error) return friendly(error.message);
  return null;
}

export async function syncTripSchedule(
  tripId: string,
  trip: { title: string; destination: string; start_date: string; end_date: string },
  days: { id: string; trip_id: string; day_index: number; date: string; created_at: string; updated_at: string }[],
  removedDayIds: string[],
) {
  const supabase = createClient();
  if (!supabase) return "尚未連接 Supabase";

  const { error: tripError } = await supabase.from("trips").update(trip).eq("id", tripId);
  if (tripError) return friendly(tripError.message);

  if (removedDayIds.length > 0) {
    const { error: deleteError } = await supabase.from("trip_days").delete().in("id", removedDayIds);
    if (deleteError) return friendly(deleteError.message);
  }

  const { error: dayError } = await supabase.from("trip_days").upsert(days);
  if (dayError) return friendly(dayError.message);
  return null;
}

export async function syncTripRow(
  table: "trips" | "itinerary_items" | "important_items" | "attachments" | "flights" | "trip_members",
  action: "upsert" | "update" | "delete",
  entityId: string,
  row?: object,
  log?: { tripId: string; userId: string; action: "insert" | "update" | "delete" },
) {
  const supabase = createClient();
  if (!supabase) return "尚未連接 Supabase";

  const result =
    action === "delete"
      ? await supabase.from(table).delete().eq("id", entityId)
      : action === "update"
        ? await supabase.from(table).update(row ?? {}).eq("id", entityId)
        : await supabase.from(table).upsert(row ?? { id: entityId });

  if (result.error) return friendly(result.error.message);

  if (log) {
    void supabase.from("activity_logs").insert({
      trip_id: log.tripId,
      user_id: log.userId,
      action: log.action,
      entity: table,
      entity_id: entityId,
    });
  }

  return null;
}

export async function signOut() {
  const supabase = createClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}
