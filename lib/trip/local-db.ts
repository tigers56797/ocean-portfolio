import { createDemoBundle } from "@/lib/trip/mock-data";
import {
  DEMO_TRIP_ID,
  isDemoTripId,
  resolveTripId,
  type Attachment,
  type TripBundle,
} from "@/lib/trip/types";

const INDEX_KEY = "ou-trip:index";

export type TripSummary = {
  id: string;
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
};

function key(id: string) {
  return `ou-trip:${id}`;
}

function storage() {
  if (typeof window === "undefined") return null;
  return window.localStorage;
}

function stripPreviews(bundle: TripBundle): TripBundle {
  return {
    ...bundle,
    attachments: bundle.attachments.map((file) => {
      const stored: Attachment = { ...file };
      delete stored.preview_url;
      return stored;
    }),
  };
}

export function loadBundle(id: string): TripBundle | null {
  const store = storage();
  if (!store) return null;
  const raw = store.getItem(key(resolveTripId(id)));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TripBundle;
  } catch {
    return null;
  }
}

export function listLocalTrips(): TripSummary[] {
  const store = storage();
  if (!store) return [];
  try {
    const parsed = JSON.parse(store.getItem(INDEX_KEY) ?? "[]") as TripSummary[];
    return parsed
      .filter((trip) => trip.id !== DEMO_TRIP_ID)
      .sort((a, b) => a.start_date.localeCompare(b.start_date));
  } catch {
    return [];
  }
}

function writeIndex(summary: TripSummary) {
  const store = storage();
  if (!store || summary.id === DEMO_TRIP_ID) return;
  const next = listLocalTrips().filter((trip) => trip.id !== summary.id);
  next.push(summary);
  store.setItem(INDEX_KEY, JSON.stringify(next));
}

export function saveBundle(bundle: TripBundle) {
  const store = storage();
  if (!store) return;
  store.setItem(key(bundle.trip.id), JSON.stringify(stripPreviews(bundle)));
  writeIndex({
    id: bundle.trip.id,
    title: bundle.trip.title,
    destination: bundle.trip.destination,
    start_date: bundle.trip.start_date,
    end_date: bundle.trip.end_date,
  });
}

export function clearBundle(id: string) {
  const store = storage();
  if (!store) return;
  const resolved = resolveTripId(id);
  store.removeItem(key(resolved));
  if (!isDemoTripId(resolved)) {
    const next = listLocalTrips().filter((trip) => trip.id !== resolved);
    store.setItem(INDEX_KEY, JSON.stringify(next));
  }
}

export function loadWorkspace(routeId: string): TripBundle | null {
  if (isDemoTripId(routeId)) {
    return loadBundle(DEMO_TRIP_ID) ?? createDemoBundle();
  }
  return loadBundle(routeId);
}
