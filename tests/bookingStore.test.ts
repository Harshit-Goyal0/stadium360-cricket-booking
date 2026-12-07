import { describe, expect, it } from "vitest";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import {
  createDemoBooking,
  deleteDemoBooking,
  getBookedSeatIdsForMatch,
  getDraftSelection,
  getSavedBookings,
  getSeatAvailabilityStatus,
  getSeededBookedSeatIds,
  saveDraftSelection,
} from "@/lib/bookingStore";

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

describe("bookingStore persistence & duplicate guard", () => {
  const matchId = "cpc-2026-m01";

  it("computes available, selected, and booked status accurately", () => {
    const booked = new Set(["SEAT-B"]);
    const selected = new Set(["SEAT-S"]);

    expect(getSeatAvailabilityStatus("SEAT-A", booked, selected)).toBe("available");
    expect(getSeatAvailabilityStatus("SEAT-S", booked, selected)).toBe("selected");
    expect(getSeatAvailabilityStatus("SEAT-B", booked, selected)).toBe("booked");
  });

  it("persists and retrieves draft selected seats across views", () => {
    const store = createMemoryStorage();
    saveDraftSelection(
      {
        matchId,
        seatIds: ["N1-T1-R1-S02", "N1-T1-R1-S03"],
        activeSeatId: "N1-T1-R1-S02",
        updatedAt: "2026-04-01T10:00:00Z",
      },
      store
    );

    const draft = getDraftSelection(store);
    expect(draft?.matchId).toBe(matchId);
    expect(draft?.seatIds).toEqual(["N1-T1-R1-S02", "N1-T1-R1-S03"]);
    expect(draft?.activeSeatId).toBe("N1-T1-R1-S02");
  });

  it("creates a booking, prevents duplicate bookings, and releases on delete", () => {
    const store = createMemoryStorage();
    const seeded = new Set(getSeededBookedSeatIds(matchId));
    const availableSeats = STADIUM_SEATS.filter((s) => !seeded.has(s.id)).slice(
      0,
      2
    );

    const first = createDemoBooking(
      {
        matchId,
        seatIds: availableSeats.map((s) => s.id),
        attendeeName: "Aarav Sharma",
        attendeeEmail: "aarav@example.com",
        attendeePhone: "9876543210",
        paymentMethodLabel: "Demo UPI",
      },
      store
    );

    expect(first.ok).toBe(true);
    if (!first.ok) return;

    expect(getSavedBookings(store)).toHaveLength(1);
    const bookedAfter = getBookedSeatIdsForMatch(matchId, store);
    expect(bookedAfter.has(availableSeats[0].id)).toBe(true);

    // Duplicate booking attempt must fail
    const duplicate = createDemoBooking(
      {
        matchId,
        seatIds: [availableSeats[0].id],
        attendeeName: "Duplicate User",
        attendeeEmail: "dup@example.com",
        attendeePhone: "9876543211",
        paymentMethodLabel: "Demo Card",
      },
      store
    );
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.conflictingSeatIds).toContain(availableSeats[0].id);
    }

    // Deleting the booking releases the seats again
    deleteDemoBooking(first.booking.bookingId, store);
    expect(getSavedBookings(store)).toHaveLength(0);
    expect(
      getBookedSeatIdsForMatch(matchId, store).has(availableSeats[0].id)
    ).toBe(false);
  });
});
