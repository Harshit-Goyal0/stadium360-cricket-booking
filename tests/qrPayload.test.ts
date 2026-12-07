import { describe, expect, it } from "vitest";
import QRCode from "qrcode";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import {
  createDemoBooking,
  getBookedSeatIdsForMatch,
  getDraftSelection,
  getSavedBookings,
  getSeededBookedSeatIds,
  saveDraftSelection,
} from "@/lib/bookingStore";
import { buildTicketQRPayload } from "@/lib/qrPayload";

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

describe("end-to-end demo booking & QR generation workflow", () => {
  it("flows from seat selection to LocalStorage booking, QR payload & image, and repeat-booking guard", async () => {
    const storage = createMemoryStorage();
    const matchId = "cpc-2026-m02";
    const seeded = new Set(getSeededBookedSeatIds(matchId));
    const chosenSeats = STADIUM_SEATS.filter((s) => !seeded.has(s.id)).slice(
      0,
      2
    );

    // 1. Save draft selection (simulating 3D seat click)
    saveDraftSelection(
      {
        matchId,
        seatIds: chosenSeats.map((s) => s.id),
        activeSeatId: chosenSeats[0].id,
        updatedAt: new Date().toISOString(),
      },
      storage
    );

    expect(getDraftSelection(storage)?.seatIds).toHaveLength(2);

    // 2. Confirm demo checkout
    const result = createDemoBooking(
      {
        matchId,
        seatIds: chosenSeats.map((s) => s.id),
        attendeeName: "Priya Nair",
        attendeeEmail: "priya@stadium360.demo",
        attendeePhone: "9988776655",
        paymentMethodLabel: "Simulated Demo UPI",
      },
      storage
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    // Draft should be cleared after confirmation
    expect(getDraftSelection(storage)).toBeNull();

    // 3. Reload check: bookings persist and seats stay unavailable
    const saved = getSavedBookings(storage);
    expect(saved).toHaveLength(1);
    const bookedAfter = getBookedSeatIdsForMatch(matchId, storage);
    expect(bookedAfter.has(chosenSeats[0].id)).toBe(true);
    expect(bookedAfter.has(chosenSeats[1].id)).toBe(true);

    // 4. Repeat booking of same seat must be rejected
    const repeatAttempt = createDemoBooking(
      {
        matchId,
        seatIds: [chosenSeats[0].id],
        attendeeName: "Another User",
        attendeeEmail: "other@example.com",
        attendeePhone: "9111222333",
        paymentMethodLabel: "Test Event Voucher",
      },
      storage
    );
    expect(repeatAttempt.ok).toBe(false);

    // 5. Generate QR payload and DataURL image
    const payloadStr = buildTicketQRPayload(result.booking);
    const parsed = JSON.parse(payloadStr);
    expect(parsed.platform).toBe("STADIUM360");
    expect(parsed.mode).toBe("DEMO_ONLY");
    expect(parsed.bookingId).toBe(result.booking.bookingId);
    expect(parsed.seats).toHaveLength(2);
    expect(parsed.seats[0]).toMatchObject({
      seatId: chosenSeats[0].id,
      stand: chosenSeats[0].standName,
      block: chosenSeats[0].blockId,
      row: chosenSeats[0].row,
      seat: chosenSeats[0].seatNumber,
      price: chosenSeats[0].price,
    });

    const dataUrl = await QRCode.toDataURL(payloadStr);
    expect(dataUrl.startsWith("data:image/png;base64,")).toBe(true);
  });
});
