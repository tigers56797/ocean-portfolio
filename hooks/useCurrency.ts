"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CURRENCIES,
  FALLBACK_RATES,
  convert,
  type CurrencyCode,
} from "@/lib/currency";

export function useCurrency() {
  const [amount, setAmount] = useState("10000");
  const [from, setFrom] = useState<CurrencyCode>("KRW");
  const [to, setTo] = useState<CurrencyCode>("TWD");
  const [rates, setRates] = useState(FALLBACK_RATES);
  const [rateLabel, setRateLabel] = useState("參考匯率");
  const [updatedAt, setUpdatedAt] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch("/api/rates");
        if (!response.ok) return;
        const data = (await response.json()) as {
          rates?: Record<string, number>;
          live?: boolean;
          updatedAt?: string;
        };
        if (cancelled || !data.rates) return;
        setRates({ ...FALLBACK_RATES, ...data.rates });
        setRateLabel(data.live ? "即時匯率" : "參考匯率");
        setUpdatedAt(data.updatedAt ?? "");
      } catch {
        // Keep the fallback rates already on screen.
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const converted = useMemo(() => {
    const value = Number(amount.replace(/,/g, "").trim());
    if (!Number.isFinite(value)) return 0;
    return convert(value, from, to, rates);
  }, [amount, from, to, rates]);

  function swap() {
    setFrom(to);
    setTo(from);
  }

  const updatedLabel = formatUpdated(updatedAt);

  return {
    amount,
    setAmount,
    from,
    setFrom,
    to,
    setTo,
    converted,
    swap,
    currencies: CURRENCIES,
    rateLabel: updatedLabel ? `${rateLabel} · ${updatedLabel}` : rateLabel,
  };
}

function formatUpdated(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("zh-TW", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Taipei",
  }).format(date);
}
