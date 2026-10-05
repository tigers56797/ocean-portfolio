export type CurrencyCode = "TWD" | "KRW" | "JPY" | "USD" | "EUR" | "THB" | "VND";

export type Currency = {
  code: CurrencyCode;
  label: string;
  symbol: string;
};

export const CURRENCIES: Currency[] = [
  { code: "TWD", label: "新台幣", symbol: "NT$" },
  { code: "KRW", label: "韓元", symbol: "₩" },
  { code: "JPY", label: "日圓", symbol: "¥" },
  { code: "USD", label: "美元", symbol: "$" },
  { code: "EUR", label: "歐元", symbol: "€" },
  { code: "THB", label: "泰銖", symbol: "฿" },
  { code: "VND", label: "越南盾", symbol: "₫" },
];

/** Units of currency per 1 USD. Approximate fallback until a live rate loads. */
export const FALLBACK_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  TWD: 32.4,
  KRW: 1420,
  JPY: 151,
  EUR: 0.92,
  THB: 36.5,
  VND: 25400,
};

export function convert(
  amount: number,
  from: string,
  to: string,
  perUsd: Record<string, number>,
) {
  if (from === to) return amount;
  const fromRate = perUsd[from];
  const toRate = perUsd[to];
  if (!fromRate || !toRate) return 0;
  return (amount / fromRate) * toRate;
}

export async function fetchLiveRates() {
  const response = await fetch("https://open.er-api.com/v6/latest/USD", {
    next: { revalidate: 60 * 60 },
  });
  if (!response.ok) return null;
  const data = (await response.json()) as {
    result?: string;
    time_last_update_utc?: string;
    rates?: Record<string, number>;
  };
  if (data.result !== "success" || !data.rates) return null;

  const rates: Record<string, number> = { USD: 1 };
  for (const code of Object.keys(FALLBACK_RATES)) {
    const value = data.rates[code];
    if (typeof value === "number" && value > 0) rates[code] = value;
  }

  return {
    rates,
    updatedAt: data.time_last_update_utc ?? "",
  };
}

export function currencyByCode(code: string) {
  return CURRENCIES.find((item) => item.code === code) ?? CURRENCIES[0];
}

export function formatMoney(code: string, value: number) {
  if (!Number.isFinite(value)) return "—";
  try {
    return new Intl.NumberFormat("zh-TW", {
      style: "currency",
      currency: code,
      maximumFractionDigits: Math.abs(value) >= 100 ? 0 : 2,
    }).format(value);
  } catch {
    return value.toFixed(2);
  }
}
