import type { BookingRecord, SeatTier } from "@/types/stadium";
import { UPCOMING_MATCHES } from "@/data/matches";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import { getSeededBookedSeatIds } from "@/lib/bookingStore";
import { getTierPrices, type TierPriceMap } from "@/lib/adminConfigStore";

export interface CategoryStats {
  tier: SeatTier;
  label: string;
  unitPrice: number;
  totalSeats: number;
  bookedSeats: number;
  userBookedSeats: number;
  availableSeats: number;
  occupancyPercent: number;
  userRevenue: number;
}

export interface MatchStats {
  matchId: string;
  matchTitle: string;
  dateLabel: string;
  totalSeats: number;
  bookedSeats: number;
  availableSeats: number;
  occupancyPercent: number;
  userBookingsCount: number;
  userRevenue: number;
}

export interface AdminDashboardStats {
  totalSeats: number;
  bookedSeats: number;
  seededBookedSeats: number;
  userBookedSeats: number;
  availableSeats: number;
  occupancyPercent: number;
  totalBookingsCount: number;
  demoRevenue: number;
  demoSubtotal: number;
  demoConvenienceFees: number;
  averageBookingValue: number;
  categoryBreakdown: CategoryStats[];
  matchBreakdown: MatchStats[];
  recentBookings: BookingRecord[];
}

const TIER_ORDER: Array<{ tier: SeatTier; label: string }> = [
  { tier: "vip", label: "VIP Pavilion Terrace" },
  { tier: "lower", label: "Tier 1 • Lower Red Bowl" },
  { tier: "mid", label: "Tier 2 • Electric Blue Club" },
  { tier: "upper", label: "Tier 3 • Upper Sky Deck" },
];

/**
 * Aggregates live stadium inventory, occupancy, category stats, and
 * demo ticket revenue directly from LocalStorage booking records.
 */
export function computeAdminDashboardStats(
  bookings: BookingRecord[],
  selectedMatchId: string | "all" = "all",
  tierPrices?: TierPriceMap
): AdminDashboardStats {
  const priceMap = tierPrices ?? getTierPrices();
  const matchesInScope =
    selectedMatchId === "all"
      ? UPCOMING_MATCHES
      : UPCOMING_MATCHES.filter((m) => m.id === selectedMatchId);

  const scopedBookings =
    selectedMatchId === "all"
      ? bookings
      : bookings.filter((b) => b.matchId === selectedMatchId);

  const seatById = new Map(STADIUM_SEATS.map((s) => [s.id, s]));

  let totalSeats = 0;
  let totalBookedSeats = 0;
  let totalSeededSeats = 0;
  let totalUserBookedSeats = 0;

  const catBookedCounts: Record<SeatTier, number> = {
    vip: 0,
    lower: 0,
    mid: 0,
    upper: 0,
  };
  const catUserBookedCounts: Record<SeatTier, number> = {
    vip: 0,
    lower: 0,
    mid: 0,
    upper: 0,
  };
  const catTotalCounts: Record<SeatTier, number> = {
    vip: 0,
    lower: 0,
    mid: 0,
    upper: 0,
  };
  const catUserRevenue: Record<SeatTier, number> = {
    vip: 0,
    lower: 0,
    mid: 0,
    upper: 0,
  };

  const matchBreakdown: MatchStats[] = [];

  for (const match of matchesInScope) {
    const seededSet = new Set(getSeededBookedSeatIds(match.id));
    const matchBookings = bookings.filter((b) => b.matchId === match.id);
    const userSeatSet = new Set<string>();

    let matchUserRevenue = 0;
    for (const b of matchBookings) {
      matchUserRevenue += b.totalAmount;
      for (const summary of b.seatSummaries) {
        userSeatSet.add(summary.seatId);
        const seatObj = seatById.get(summary.seatId);
        if (seatObj) {
          catUserRevenue[seatObj.tier] += summary.price;
        }
      }
    }

    const combinedBooked = new Set<string>([...seededSet, ...userSeatSet]);

    for (const seat of STADIUM_SEATS) {
      catTotalCounts[seat.tier] += 1;
      if (combinedBooked.has(seat.id)) {
        catBookedCounts[seat.tier] += 1;
      }
      if (userSeatSet.has(seat.id)) {
        catUserBookedCounts[seat.tier] += 1;
      }
    }

    const matchTotal = STADIUM_SEATS.length;
    const matchBooked = combinedBooked.size;
    const matchAvailable = matchTotal - matchBooked;

    totalSeats += matchTotal;
    totalBookedSeats += matchBooked;
    totalSeededSeats += seededSet.size;
    totalUserBookedSeats += userSeatSet.size;

    matchBreakdown.push({
      matchId: match.id,
      matchTitle: match.title,
      dateLabel: match.dateLabel,
      totalSeats: matchTotal,
      bookedSeats: matchBooked,
      availableSeats: matchAvailable,
      occupancyPercent: Math.round((matchBooked / matchTotal) * 100),
      userBookingsCount: matchBookings.length,
      userRevenue: matchUserRevenue,
    });
  }

  const demoRevenue = scopedBookings.reduce((s, b) => s + b.totalAmount, 0);
  const demoSubtotal = scopedBookings.reduce((s, b) => s + b.subtotal, 0);
  const demoConvenienceFees = scopedBookings.reduce(
    (s, b) => s + b.convenienceFee,
    0
  );

  const categoryBreakdown: CategoryStats[] = TIER_ORDER.map(
    ({ tier, label }) => {
      const total = catTotalCounts[tier];
      const booked = catBookedCounts[tier];
      const available = total - booked;
      return {
        tier,
        label,
        unitPrice: priceMap[tier],
        totalSeats: total,
        bookedSeats: booked,
        userBookedSeats: catUserBookedCounts[tier],
        availableSeats: available,
        occupancyPercent: total > 0 ? Math.round((booked / total) * 100) : 0,
        userRevenue: catUserRevenue[tier],
      };
    }
  );

  const recentBookings = [...scopedBookings].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return {
    totalSeats,
    bookedSeats: totalBookedSeats,
    seededBookedSeats: totalSeededSeats,
    userBookedSeats: totalUserBookedSeats,
    availableSeats: totalSeats - totalBookedSeats,
    occupancyPercent:
      totalSeats > 0 ? Math.round((totalBookedSeats / totalSeats) * 100) : 0,
    totalBookingsCount: scopedBookings.length,
    demoRevenue,
    demoSubtotal,
    demoConvenienceFees,
    averageBookingValue:
      scopedBookings.length > 0
        ? Math.round(demoRevenue / scopedBookings.length)
        : 0,
    categoryBreakdown,
    matchBreakdown,
    recentBookings,
  };
}
