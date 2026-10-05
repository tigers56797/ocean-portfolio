"use client";

import { ArrowLeftRight, ArrowUpDown } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useCurrency } from "@/hooks/useCurrency";
import {
  currencyByCode,
  type Currency,
  type CurrencyCode,
} from "@/lib/currency";

export function CurrencyConverter() {
  const [open, setOpen] = useState(false);
  const currency = useCurrency();
  const fromMeta = currencyByCode(currency.from);
  const toMeta = currencyByCode(currency.to);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#E7E0D6] bg-[#FFFCF8] text-[#E36A45] shadow-[0_6px_16px_rgba(80,56,36,0.05)]"
        aria-label="匯率換算"
      >
        <ArrowLeftRight className="size-5" />
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent title="匯率換算" description={currency.rateLabel}>
          <div className="space-y-3">
            <CurrencyRow
              currencies={currency.currencies}
              code={currency.from}
              onCode={(code) => currency.setFrom(code)}
              symbol={fromMeta.symbol}
              value={currency.amount}
              onValue={currency.setAmount}
            />
            <div className="flex justify-center">
              <button
                type="button"
                onClick={currency.swap}
                className="grid size-10 place-items-center rounded-full border border-[#E7E0D6] bg-white text-[#E36A45]"
                aria-label="交換幣別"
              >
                <ArrowUpDown className="size-4" />
              </button>
            </div>
            <div className="rounded-[22px] border border-[#E7E0D6] bg-[#FBF8F4] p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="sr-only" htmlFor="currency-to">
                  目標幣別
                </label>
                <select
                  id="currency-to"
                  value={currency.to}
                  onChange={(event) => currency.setTo(event.target.value as CurrencyCode)}
                  className="h-10 rounded-xl border border-[#E7E0D6] bg-white px-3 text-sm font-semibold"
                >
                  {currency.currencies.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.code} {item.label}
                    </option>
                  ))}
                </select>
                <span className="text-sm text-[#8A8178]">{toMeta.symbol}</span>
              </div>
              <p className="text-[32px] font-semibold tracking-tight text-[#2C2824]">
                {formatPlain(currency.converted)}
              </p>
            </div>
            <p className="px-1 text-[13px] text-[#8A8178]">
              {currency.rateLabel}，實際兌換以銀行為準。
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function formatPlain(value: number) {
  const digits = Math.abs(value) >= 100 ? 0 : 2;
  return new Intl.NumberFormat("zh-TW", { maximumFractionDigits: digits }).format(value);
}

function CurrencyRow({
  currencies,
  code,
  onCode,
  symbol,
  value,
  onValue,
}: {
  currencies: Currency[];
  code: CurrencyCode;
  onCode: (code: CurrencyCode) => void;
  symbol: string;
  value: string;
  onValue: (value: string) => void;
}) {
  return (
    <div className="rounded-[22px] border border-[#E7E0D6] bg-white p-3">
      <label className="mb-2 flex items-center justify-between gap-3">
        <span className="sr-only">來源幣別</span>
        <select
          value={code}
          onChange={(event) => onCode(event.target.value as CurrencyCode)}
          className="h-10 rounded-xl border border-[#E7E0D6] bg-[#FFFCF8] px-3 text-sm font-semibold"
        >
          {currencies.map((item) => (
            <option key={item.code} value={item.code}>
              {item.code} {item.label}
            </option>
          ))}
        </select>
        <span className="text-sm text-[#8A8178]">{symbol}</span>
      </label>
      <Input
        inputMode="decimal"
        value={value}
        onChange={(event) => onValue(event.target.value)}
        className="border-0 bg-transparent px-1 text-[28px] font-semibold shadow-none focus:ring-0"
        aria-label="金額"
      />
    </div>
  );
}
