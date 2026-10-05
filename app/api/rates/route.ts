import { FALLBACK_RATES, fetchLiveRates } from "@/lib/currency";

export async function GET() {
  try {
    const live = await fetchLiveRates();
    if (!live) {
      return Response.json({ rates: FALLBACK_RATES, live: false, updatedAt: "" });
    }
    return Response.json(
      { rates: { ...FALLBACK_RATES, ...live.rates }, live: true, updatedAt: live.updatedAt },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch {
    return Response.json({ rates: FALLBACK_RATES, live: false, updatedAt: "" });
  }
}
