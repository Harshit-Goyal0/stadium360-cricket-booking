import type { Seat, SeatTier } from "@/types/stadium";
import { TIER_CONFIGS, VIP_TIER_CONFIG } from "@/lib/stadiumLayout";

const ADMIN_PRICE_OVERRIDES_KEY = "stadium360_tier_prices_v1";

export type TierPriceMap = Record<SeatTier, number>;

export const DEFAULT_TIER_PRICES: TierPriceMap = {
  vip: VIP_TIER_CONFIG.basePrice,
  lower: TIER_CONFIGS.lower.basePrice,
  mid: TIER_CONFIGS.mid.basePrice,
  upper: TIER_CONFIGS.upper.basePrice,
};

function safeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getTierPrices(storage?: Storage | null): TierPriceMap {
  const store = storage === undefined ? safeStorage() : storage;
  if (!store) return { ...DEFAULT_TIER_PRICES };

  try {
    const raw = store.getItem(ADMIN_PRICE_OVERRIDES_KEY);
    if (!raw) return { ...DEFAULT_TIER_PRICES };
    const parsed = JSON.parse(raw) as Partial<TierPriceMap>;
    return {
      vip:
        typeof parsed.vip === "number" && parsed.vip > 0
          ? parsed.vip
          : DEFAULT_TIER_PRICES.vip,
      lower:
        typeof parsed.lower === "number" && parsed.lower > 0
          ? parsed.lower
          : DEFAULT_TIER_PRICES.lower,
      mid:
        typeof parsed.mid === "number" && parsed.mid > 0
          ? parsed.mid
          : DEFAULT_TIER_PRICES.mid,
      upper:
        typeof parsed.upper === "number" && parsed.upper > 0
          ? parsed.upper
          : DEFAULT_TIER_PRICES.upper,
    };
  } catch {
    return { ...DEFAULT_TIER_PRICES };
  }
}

export function saveTierPrices(
  prices: TierPriceMap,
  storage?: Storage | null
): void {
  const store = storage === undefined ? safeStorage() : storage;
  if (!store) return;
  try {
    store.setItem(ADMIN_PRICE_OVERRIDES_KEY, JSON.stringify(prices));
  } catch {
    // Ignore storage errors
  }
}

export function resetTierPrices(storage?: Storage | null): TierPriceMap {
  const store = storage === undefined ? safeStorage() : storage;
  if (store) {
    store.removeItem(ADMIN_PRICE_OVERRIDES_KEY);
  }
  return { ...DEFAULT_TIER_PRICES };
}

export function getEffectiveSeatPrice(
  seat: Pick<Seat, "tier" | "price">,
  prices?: TierPriceMap
): number {
  const map = prices ?? getTierPrices();
  return map[seat.tier] ?? seat.price;
}
