import type { BookingRecord } from "@/types/stadium";

export interface TicketQRPayload {
  platform: "STADIUM360";
  mode: "DEMO_ONLY";
  bookingId: string;
  matchId: string;
  matchTitle: string;
  matchDate: string;
  attendeeName: string;
  seats: Array<{
    seatId: string;
    stand: string;
    block: string;
    tier: string;
    row: number;
    seat: number;
    price: number;
  }>;
  totalAmount: number;
  issuedAt: string;
}

/**
 * Serializes a confirmed demo booking into a structured JSON string
 * encoded inside the digital ticket QR code.
 */
export function buildTicketQRPayload(booking: BookingRecord): string {
  const payload: TicketQRPayload = {
    platform: "STADIUM360",
    mode: "DEMO_ONLY",
    bookingId: booking.bookingId,
    matchId: booking.matchId,
    matchTitle: booking.matchTitle,
    matchDate: booking.matchDate,
    attendeeName: booking.attendeeName,
    seats: booking.seatSummaries.map((s) => ({
      seatId: s.seatId,
      stand: s.standName,
      block: s.blockId,
      tier: s.tierLabel,
      row: s.row,
      seat: s.seatNumber,
      price: s.price,
    })),
    totalAmount: booking.totalAmount,
    issuedAt: booking.createdAt,
  };

  return JSON.stringify(payload);
}
