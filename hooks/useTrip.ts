"use client";

import { createContext, useContext } from "react";
import type {
  Attachment,
  Flight,
  FlightDraft,
  ImportantDraft,
  ImportantItem,
  ItemDraft,
  ItineraryItem,
  Trip,
  TripBundle,
  TripDay,
  TripMember,
  TripRole,
} from "@/lib/trip/types";

export type TripContextValue = {
  status: "loading" | "ready" | "error" | "login";
  error: string | null;
  mode: "demo" | "local" | "remote";
  routeId: string;
  trip: Trip | null;
  members: TripMember[];
  days: TripDay[];
  items: ItineraryItem[];
  importantItems: ImportantItem[];
  attachments: Attachment[];
  flights: Flight[];
  activeDayId: string | null;
  setActiveDayId: (id: string) => void;
  onlineUserIds: string[];
  currentUserId: string;
  role: TripRole;
  canEdit: boolean;
  updateTrip: (
    patch: Partial<Pick<Trip, "title" | "destination" | "start_date" | "end_date">>,
  ) => void;
  saveItem: (draft: ItemDraft, id?: string) => void;
  deleteItem: (id: string) => void;
  saveImportant: (draft: ImportantDraft, id?: string) => void;
  deleteImportant: (id: string) => void;
  addAttachment: (file: File) => void;
  deleteAttachment: (id: string) => void;
  saveFlight: (draft: FlightDraft, id?: string) => void;
  deleteFlight: (id: string) => void;
  resetDemo: () => void;
  reload: () => void;
  signOut: () => Promise<void>;
  setMemberRole: (memberId: string, role: TripRole) => Promise<void>;
  removeMember: (memberId: string) => Promise<"left" | "removed" | null>;
};

export const TripContext = createContext<TripContextValue | null>(null);

export function useTrip() {
  const value = useContext(TripContext);
  if (!value) {
    throw new Error("useTrip must be used within TripProvider");
  }
  return value;
}

export function emptyBundleView(): Pick<
  TripContextValue,
  | "trip"
  | "members"
  | "days"
  | "items"
  | "importantItems"
  | "attachments"
  | "flights"
> {
  return {
    trip: null,
    members: [],
    days: [],
    items: [],
    importantItems: [],
    attachments: [],
    flights: [],
  };
}

export function viewFromBundle(bundle: TripBundle | null) {
  if (!bundle) return emptyBundleView();
  return {
    trip: bundle.trip,
    members: bundle.members,
    days: bundle.days,
    items: bundle.items,
    importantItems: bundle.importantItems,
    attachments: bundle.attachments,
    flights: bundle.flights,
  };
}
