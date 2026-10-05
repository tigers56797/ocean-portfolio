"use client";

import { CalendarDays, Plane } from "lucide-react";
import { useEffect, useState } from "react";
import { CurrencyConverter } from "@/components/trip/CurrencyConverter";
import { FlightSheet } from "@/components/trip/FlightSheet";
import { cardClass } from "@/components/trip/ui";
import { useTrip } from "@/hooks/useTrip";
import { formatClock, formatTripDate, getCountdown } from "@/lib/trip/format";

export function TripCountdown() {
  const { trip, flights } = useTrip();
  const [now, setNow] = useState(() => new Date());
  const [flightOpen, setFlightOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!trip) return null;

  const flight = [...flights].sort((a, b) => a.depart_at.localeCompare(b.depart_at))[0];
  const target = flight?.depart_at || `${trip.start_date}T00:00:00+08:00`;
  const countdown = getCountdown(target, now);
  const summary = flight
    ? `${flight.flight_number} · ${flight.depart_airport} → ${flight.arrive_airport}${
        flight.depart_at ? ` · ${formatClock(flight.depart_at)}` : ""
      }`
    : "加入航班資訊";

  return (
    <section className={`${cardClass} mx-4 mt-4 flex items-start gap-3 p-4`}>
      <div className="min-w-0 flex-1">
        {countdown.status === "upcoming" ? (
          <>
            <p className="text-[13px] text-[#8A8178]">距離出發還有</p>
            <p className="mt-1 text-[32px] leading-none font-semibold tracking-tight">
              <span className="text-[#E36A45]">{countdown.days}</span>
              <span className="ml-1 text-[18px] font-medium text-[#2C2824]">天</span>
              <span className="ml-2 text-[#E36A45]">{countdown.hours}</span>
              <span className="ml-1 text-[18px] font-medium text-[#2C2824]">小時</span>
            </p>
          </>
        ) : (
          <>
            <p className="text-[13px] text-[#8A8178]">旅程進行中</p>
            <p className="mt-1 text-[32px] leading-none font-semibold tracking-tight">
              <span className="text-[18px] font-medium text-[#2C2824]">第 </span>
              <span className="text-[#E36A45]">{countdown.day}</span>
              <span className="ml-1 text-[18px] font-medium text-[#2C2824]">天</span>
            </p>
          </>
        )}
        <p className="mt-3 flex items-center gap-1.5 text-sm text-[#6F6760]">
          <CalendarDays className="size-4 text-[#E36A45]" />
          {formatTripDate(trip.start_date)}
        </p>
        <button
          type="button"
          onClick={() => setFlightOpen(true)}
          className="mt-2 flex max-w-full items-center gap-1.5 text-left text-sm font-medium text-[#2C2824]"
        >
          <Plane className="size-4 shrink-0 text-[#E36A45]" />
          <span className="truncate">{summary}</span>
        </button>
      </div>
      <CurrencyConverter />
      <FlightSheet open={flightOpen} onOpenChange={setFlightOpen} />
    </section>
  );
}
