import type { TripRealtimeEvent } from "@/hooks/useTripRealtime";
import type {
  Attachment,
  Flight,
  ImportantItem,
  ItineraryItem,
  TripBundle,
} from "@/lib/trip/types";

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function newer(incoming: string, current: string) {
  return incoming > current;
}

export function applyTripEvent(bundle: TripBundle, event: TripRealtimeEvent): TripBundle {
  if (event.table === "trip_members") return bundle;

  if (event.event === "DELETE") {
    const id = text(event.oldRow?.id) || text(event.row.id);
    if (!id) return bundle;
    if (event.table === "itinerary_items") {
      return { ...bundle, items: bundle.items.filter((item) => item.id !== id) };
    }
    if (event.table === "important_items") {
      return { ...bundle, importantItems: bundle.importantItems.filter((item) => item.id !== id) };
    }
    if (event.table === "attachments") {
      return { ...bundle, attachments: bundle.attachments.filter((item) => item.id !== id) };
    }
    return { ...bundle, flights: bundle.flights.filter((item) => item.id !== id) };
  }

  const id = text(event.row.id);
  if (!id) return bundle;
  const updatedAt = text(event.row.updated_at) || new Date().toISOString();
  const createdAt = text(event.row.created_at) || updatedAt;

  if (event.table === "itinerary_items") {
    const row: ItineraryItem = {
      id,
      trip_id: text(event.row.trip_id),
      day_id: text(event.row.day_id),
      time: text(event.row.time) || "00:00",
      item_type: (text(event.row.item_type) || "other") as ItineraryItem["item_type"],
      title: text(event.row.title),
      location: text(event.row.location),
      maps_url: text(event.row.maps_url),
      note: text(event.row.note),
      created_at: createdAt,
      updated_at: updatedAt,
    };
    return merge(bundle, "items", row);
  }

  if (event.table === "important_items") {
    const row: ImportantItem = {
      id,
      trip_id: text(event.row.trip_id),
      title: text(event.row.title),
      kind: (text(event.row.kind) || "other") as ImportantItem["kind"],
      note: text(event.row.note),
      url: text(event.row.url),
      created_at: createdAt,
      updated_at: updatedAt,
    };
    return merge(bundle, "importantItems", row);
  }

  if (event.table === "attachments") {
    const row: Attachment = {
      id,
      trip_id: text(event.row.trip_id),
      user_id: text(event.row.user_id),
      name: text(event.row.name),
      file_path: text(event.row.file_path),
      mime_type: text(event.row.mime_type),
      size_bytes: Number(event.row.size_bytes ?? 0),
      created_at: createdAt,
      updated_at: updatedAt,
    };
    const index = bundle.attachments.findIndex((item) => item.id === row.id);
    if (index === -1) return { ...bundle, attachments: [row, ...bundle.attachments] };
    const current = bundle.attachments[index];
    if (!newer(row.updated_at, current.updated_at)) return bundle;
    const next = bundle.attachments.slice();
    next[index] = { ...row, preview_url: current.preview_url };
    return { ...bundle, attachments: next };
  }

  const row: Flight = {
    id,
    trip_id: text(event.row.trip_id),
    airline: text(event.row.airline),
    flight_number: text(event.row.flight_number),
    depart_airport: text(event.row.depart_airport),
    arrive_airport: text(event.row.arrive_airport),
    depart_at: text(event.row.depart_at),
    arrive_at: text(event.row.arrive_at),
    note: text(event.row.note),
    created_at: createdAt,
    updated_at: updatedAt,
  };
  return merge(bundle, "flights", row);
}

function merge<T extends { id: string; updated_at: string }>(
  bundle: TripBundle,
  key: "items" | "importantItems" | "flights",
  row: T,
): TripBundle {
  const list = bundle[key] as unknown as T[];
  const index = list.findIndex((item) => item.id === row.id);
  if (index === -1) return { ...bundle, [key]: [...list, row] };
  if (!newer(row.updated_at, list[index].updated_at)) return bundle;
  const next = list.slice();
  next[index] = row;
  return { ...bundle, [key]: next };
}
