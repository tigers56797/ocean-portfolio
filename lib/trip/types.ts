export type TripRole = "owner" | "editor" | "viewer";

export type ItemType =
  | "transport"
  | "food"
  | "activity"
  | "stay"
  | "flight"
  | "other";

export type ImportantKind = "entry" | "ticket" | "pass" | "other";

export type Trip = {
  id: string;
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
};

export type TripMember = {
  id: string;
  trip_id: string;
  user_id: string;
  role: TripRole;
  display_name: string;
  avatar_url: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
};

export type TripDay = {
  id: string;
  trip_id: string;
  day_index: number;
  date: string;
  created_at: string;
  updated_at: string;
};

export type ItineraryItem = {
  id: string;
  trip_id: string;
  day_id: string;
  time: string;
  item_type: ItemType;
  title: string;
  location: string;
  maps_url: string;
  note: string;
  created_at: string;
  updated_at: string;
};

export type ImportantItem = {
  id: string;
  trip_id: string;
  title: string;
  kind: ImportantKind;
  note: string;
  url: string;
  created_at: string;
  updated_at: string;
};

export type Attachment = {
  id: string;
  trip_id: string;
  user_id: string;
  name: string;
  file_path: string;
  mime_type: string;
  size_bytes: number;
  preview_url?: string;
  created_at: string;
  updated_at: string;
};

export type Flight = {
  id: string;
  trip_id: string;
  airline: string;
  flight_number: string;
  depart_airport: string;
  arrive_airport: string;
  depart_at: string;
  arrive_at: string;
  note: string;
  created_at: string;
  updated_at: string;
};

export type TripBundle = {
  trip: Trip;
  members: TripMember[];
  days: TripDay[];
  items: ItineraryItem[];
  importantItems: ImportantItem[];
  attachments: Attachment[];
  flights: Flight[];
};

export type ItemDraft = {
  day_id: string;
  time: string;
  item_type: ItemType;
  title: string;
  location: string;
  maps_url: string;
  note: string;
};

export type ImportantDraft = {
  title: string;
  kind: ImportantKind;
  note: string;
  url: string;
};

export type FlightDraft = {
  airline: string;
  flight_number: string;
  depart_airport: string;
  arrive_airport: string;
  depart_at: string;
  arrive_at: string;
  note: string;
};

export const DEMO_TRIP_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_USER_ID = "00000000-0000-4000-8000-0000000000a1";
export const MINA_USER_ID = "00000000-0000-4000-8000-0000000000a2";
export const KAI_USER_ID = "00000000-0000-4000-8000-0000000000a3";

export function isDemoTripId(id: string) {
  return id === "demo" || id === DEMO_TRIP_ID;
}

export function resolveTripId(id: string) {
  return id === "demo" ? DEMO_TRIP_ID : id;
}

export function canEditRole(role: TripRole) {
  return role === "owner" || role === "editor";
}

export function roleLabel(role: TripRole) {
  if (role === "owner") return "擁有者";
  if (role === "editor") return "可編輯";
  return "僅檢視";
}
