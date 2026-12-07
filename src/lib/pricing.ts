import type { Seat } from "@/types/stadium";

export const CONVENIENCE_FEE_RATE = 0.06; // 6% demo platform fee
export const MAX_SEATS_PER_BOOKING = 8;

export interface PriceBreakdown {
  seatCount: number;
  subtotal: number;
  convenienceFee: number;
  totalAmount: number;
}

/**
 * Calculates subtotal, demo convenience fee, and total price for selected seats.
 */
export function calculateBookingPrice(seats: Pick<Seat, "price">[]): PriceBreakdown {
  const subtotal = seats.reduce((sum, seat) => sum + seat.price, 0);
  const convenienceFee = Math.round(subtotal * CONVENIENCE_FEE_RATE);
  return {
    seatCount: seats.length,
    subtotal,
    convenienceFee,
    totalAmount: subtotal + convenienceFee,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
