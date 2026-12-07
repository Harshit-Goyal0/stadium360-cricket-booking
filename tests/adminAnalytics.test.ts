import { describe, expect, it } from "vitest";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import { UPCOMING_MATCHES } from "@/data/matches";
import {
  createDemoBooking,
  getSavedBookings,
  getSeededBookedSeatIds,
} from "@/lib/bookingStore";
import { computeAdminDashboardStats } from "@/lib/adminAnalytics";
import {
  DEFAULT_TIER_PRICES,
  getTierPrices,
  saveTierPrices,
} from "@/lib/adminConfigStore";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("adminAnalytics statistics against actual booking records", () => {
  it("computes accurate totals, revenue, category breakdown, and match stats", () => {
    const store = createMemoryStorage();
    const matchId = UPCOMING_MATCHES[0].id;
    const seeded = new Set(getSeededBookedSeatIds(matchId));

    // Pick 1 VIP seat and 1 Mid-tier Blue seat that are not seeded
    const vipSeat = STADIUM_SEATS.find(
      (s) => s.tier === "vip" && !seeded.has(s.id)
    )!;
    const midSeat = STADIUM_SEATS.find(
      (s) => s.tier === "mid" && !seeded.has(s.id)
    )!;

    const created = createDemoBooking(
      {
        matchId,
        seatIds: [vipSeat.id, midSeat.id],
        attendeeName: "Admin Verify",
        attendeeEmail: "verify@stadium360.demo",
        attendeePhone: "9876543210",
        paymentMethodLabel: "Simulated Demo UPI",
      },
      store
    );
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const bookings = getSavedBookings(store);
    const singleMatchStats = computeAdminDashboardStats(bookings, matchId);

    expect(singleMatchStats.totalSeats).toBe(STADIUM_SEATS.length);
    expect(singleMatchStats.userBookedSeats).toBe(2);
    expect(singleMatchStats.seededBookedSeats).toBe(seeded.size);
    expect(singleMatchStats.bookedSeats).toBe(seeded.size + 2);
    expect(singleMatchStats.availableSeats).toBe(
      STADIUM_SEATS.length - (seeded.size + 2)
    );
    expect(singleMatchStats.totalBookingsCount).toBe(1);
    expect(singleMatchStats.demoRevenue).toBe(created.booking.totalAmount);
    expect(singleMatchStats.demoSubtotal).toBe(vipSeat.price + midSeat.price);

    const vipCat = singleMatchStats.categoryBreakdown.find(
      (c) => c.tier === "vip"
    )!;
    expect(vipCat.userBookedSeats).toBe(1);
    expect(vipCat.userRevenue).toBe(vipSeat.price);

    const allMatchesStats = computeAdminDashboardStats(bookings, "all");
    expect(allMatchesStats.totalSeats).toBe(
      STADIUM_SEATS.length * UPCOMING_MATCHES.length
    );
    expect(allMatchesStats.demoRevenue).toBe(created.booking.totalAmount);
  });

  it("applies saved tier price overrides to subsequent bookings", () => {
    const store = createMemoryStorage();
    saveTierPrices(
      {
        ...DEFAULT_TIER_PRICES,
        vip: 4000,
      },
      store
    );
    const prices = getTierPrices(store);
    expect(prices.vip).toBe(4000);

    const matchId = UPCOMING_MATCHES[1].id;
    const seeded = new Set(getSeededBookedSeatIds(matchId));
    const vipSeat = STADIUM_SEATS.find(
      (s) => s.tier === "vip" && !seeded.has(s.id)
    )!;

    const res = createDemoBooking(
      {
        matchId,
        seatIds: [vipSeat.id],
        attendeeName: "VIP Guest",
        attendeeEmail: "vip@stadium360.demo",
        attendeePhone: "9999999999",
        paymentMethodLabel: "Test Event Voucher",
      },
      store
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.booking.subtotal).toBe(4000);
    expect(res.booking.totalAmount).toBe(4240);
  });
});
