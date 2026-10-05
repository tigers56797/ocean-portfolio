import type { ItemType, TripDay } from "@/lib/trip/types";

export const DAY_COLORS = [
  "#E36A45",
  "#E0A15A",
  "#5EAE86",
  "#6A93C4",
  "#A98BC4",
  "#D47A9A",
];

export function dayColor(dayIndex: number) {
  return DAY_COLORS[(Math.max(dayIndex, 1) - 1) % DAY_COLORS.length];
}

export function formatDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return formatDate(date);
}

export function eachDate(start: string, end: string) {
  const dates: string[] = [];
  const cursor = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  if (Number.isNaN(cursor.getTime()) || Number.isNaN(last.getTime())) return dates;
  while (cursor <= last && dates.length < 31) {
    dates.push(formatDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

export function rebuildTripDays(
  current: TripDay[],
  tripId: string,
  dates: string[],
  now = new Date().toISOString(),
) {
  const byIndex = new Map(current.map((day) => [day.day_index, day]));
  const days = dates.map((date, index) => {
    const dayIndex = index + 1;
    const existing = byIndex.get(dayIndex);
    if (existing) {
      return { ...existing, date, updated_at: now };
    }
    return {
      id: crypto.randomUUID(),
      trip_id: tripId,
      day_index: dayIndex,
      date,
      created_at: now,
      updated_at: now,
    };
  });
  const kept = new Set(days.map((day) => day.id));
  return {
    days,
    removedDayIds: current.filter((day) => !kept.has(day.id)).map((day) => day.id),
  };
}

const WEEKDAYS = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

export function formatTripDate(date: string) {
  const value = new Date(`${date}T00:00:00`);
  if (Number.isNaN(value.getTime())) return date;
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${value.getFullYear()}.${month}.${day} ${WEEKDAYS[value.getDay()]}`;
}

export function shortDate(date: string) {
  const value = new Date(`${date}T00:00:00`);
  if (Number.isNaN(value.getTime())) return date;
  return `${value.getMonth() + 1}/${value.getDate()}`;
}

export function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export function toDatetimeLocal(iso: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const hour = pick("hour") === "24" ? "00" : pick("hour");
  return `${pick("year")}-${pick("month")}-${pick("day")}T${hour}:${pick("minute")}`;
}

export function fromDatetimeLocal(value: string) {
  if (!value) return "";
  const date = new Date(`${value}:00+08:00`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}

export function formatClock(iso: string) {
  const local = toDatetimeLocal(iso);
  return local ? local.slice(11, 16) : "";
}

export function itemTypeLabel(type: ItemType) {
  const labels: Record<ItemType, string> = {
    transport: "交通",
    food: "用餐",
    activity: "活動",
    stay: "住宿",
    flight: "航班",
    other: "其他",
  };
  return labels[type];
}

export function getCountdown(targetIso: string, now = new Date()) {
  const target = new Date(targetIso);
  const diff = target.getTime() - now.getTime();
  if (Number.isNaN(target.getTime())) {
    return { status: "upcoming" as const, days: 0, hours: 0 };
  }
  if (diff <= 0) {
    const elapsed = now.getTime() - target.getTime();
    return {
      status: "started" as const,
      day: Math.floor(elapsed / 86_400_000) + 1,
    };
  }
  return {
    status: "upcoming" as const,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
  };
}
