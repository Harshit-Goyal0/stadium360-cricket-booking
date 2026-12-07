/**
 * Core domain types for Stadium360.
 * Kept modular so 3D geometry, booking storage, and UI components share exact contracts.
 */

export type SeatTier = "lower" | "mid" | "upper" | "vip";

export type SeatColorGroup = "red" | "blue";

export type SeatAvailabilityStatus = "available" | "selected" | "booked";

export interface TeamInfo {
  code: string;
  name: string;
  shortName: string;
  primaryColor: string;
  accentColor: string;
}

export interface CricketMatch {
  id: string;
  matchNumber: string;
  title: string;
  tournament: string;
  homeTeam: TeamInfo;
  awayTeam: TeamInfo;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  city: string;
  startingPrice: number;
  baseOccupancyPercent: number;
  isFeatured?: boolean;
  tag?: string;
}

export interface StandInfo {
  id: string;
  name: string;
  shortCode: string;
  tierLabel: string;
  description: string;
  basePrice: number;
  accent: "orange" | "blue";
  blocks: string[];
}

export interface Seat {
  id: string;
  instanceIndex: number;
  standId: string;
  standName: string;
  blockId: string;
  tier: SeatTier;
  tierLabel: string;
  row: number;
  seatNumber: number;
  colorGroup: SeatColorGroup;
  price: number;
  position: [number, number, number];
  rotationY: number;
}

export interface BookingRecord {
  bookingId: string;
  matchId: string;
  matchTitle: string;
  matchDate: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  paymentMethodLabel: string;
  seatIds: string[];
  seatSummaries: Array<{
    seatId: string;
    standName: string;
    blockId: string;
    tierLabel: string;
    row: number;
    seatNumber: number;
    price: number;
  }>;
  subtotal: number;
  convenienceFee: number;
  totalAmount: number;
  createdAt: string;
  isDemo: true;
}
