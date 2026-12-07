import type {
  BookingRecord,
  Seat,
  SeatAvailabilityStatus,
} from "@/types/stadium";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import { calculateBookingPrice } from "@/lib/pricing";
import { UPCOMING_MATCHES } from "@/data/matches";
import {
  getEffectiveSeatPrice,
  getTierPrices,
} from "@/lib/adminConfigStore";

const BOOKINGS_KEY = "stadium360_bookings_v1";
const DRAFT_SELECTION_KEY = "stadium360_draft_selection_v1";

export interface DraftSelection {
  matchId: string;
  seatIds: string[];
  activeSeatId: string | null;
  updatedAt: string;
}

/**
 * Deterministic pre-booked demo seats per match so every fixture
 * displays realistic availability in the 3D stadium out of the box.
 */
export function getSeededBookedSeatIds(matchId: string): string[] {
  const matchIdx = UPCOMING_MATCHES.findIndex((m) => m.id === matchId);
  const offset = matchIdx >= 0 ? matchIdx * 7 : 3;
  const booked: string[] = [];

  for (let i = 0; i < STADIUM_SEATS.length; i++) {
    // Deterministic ~14% seeded occupancy spread across tiers and stands
    if ((i + offset) % 11 === 0 || (i + offset * 2) % 23 === 0) {
      booked.push(STADIUM_SEATS[i].id);
    }
  }
  return booked;
}

function safeGetStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getSavedBookings(storage?: Storage | null): BookingRecord[] {
  const store = storage === undefined ? safeGetStorage() : storage;
  if (!store) return [];

  try {
    const raw = store.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getBookedSeatIdsForMatch(
  matchId: string,
  storage?: Storage | null
): Set<string> {
  const seeded = getSeededBookedSeatIds(matchId);
  const bookings = getSavedBookings(storage).filter(
    (b) => b.matchId === matchId
  );

  const combined = new Set<string>(seeded);
  for (const booking of bookings) {
    for (const seatId of booking.seatIds) {
      combined.add(seatId);
    }
  }
  return combined;
}

export function getSeatAvailabilityStatus(
  seatId: string,
  bookedSeatIds: Set<string>,
  selectedSeatIds: Set<string>
): SeatAvailabilityStatus {
  if (bookedSeatIds.has(seatId)) return "booked";
  if (selectedSeatIds.has(seatId)) return "selected";
  return "available";
}

export function getDraftSelection(
  storage?: Storage | null
): DraftSelection | null {
  const store = storage === undefined ? safeGetStorage() : storage;
  if (!store) return null;

  try {
    const raw = store.getItem(DRAFT_SELECTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DraftSelection;
    if (!parsed || !Array.isArray(parsed.seatIds)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraftSelection(
  draft: DraftSelection,
  storage?: Storage | null
): void {
  const store = storage === undefined ? safeGetStorage() : storage;
  if (!store) return;
  try {
    store.setItem(DRAFT_SELECTION_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function clearDraftSelection(storage?: Storage | null): void {
  const store = storage === undefined ? safeGetStorage() : storage;
  if (!store) return;
  try {
    store.removeItem(DRAFT_SELECTION_KEY);
  } catch {
    // Ignore
  }
}

export interface CreateBookingInput {
  matchId: string;
  seatIds: string[];
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  paymentMethodLabel: string;
}

export type CreateBookingResult =
  | { ok: true; booking: BookingRecord }
  | { ok: false; error: string; conflictingSeatIds?: string[] };

/**
 * Validates seat availability against both seeded & LocalStorage bookings
 * to prevent duplicate demo bookings, then persists the new booking.
 */
export function createDemoBooking(
  input: CreateBookingInput,
  storage?: Storage | null
): CreateBookingResult {
  const store = storage === undefined ? safeGetStorage() : storage;
  const uniqueSeatIds = Array.from(new Set(input.seatIds));

  if (uniqueSeatIds.length === 0) {
    return { ok: false, error: "Select at least one seat before booking." };
  }

  const match = UPCOMING_MATCHES.find((m) => m.id === input.matchId);
  if (!match) {
    return { ok: false, error: "Selected cricket match was not found." };
  }

  const bookedSet = getBookedSeatIdsForMatch(input.matchId, store);
  const conflicting = uniqueSeatIds.filter((id) => bookedSet.has(id));
  if (conflicting.length > 0) {
    return {
      ok: false,
      error: `Duplicate booking prevented: seat(s) ${conflicting.join(", ")} are already booked for this match.`,
      conflictingSeatIds: conflicting,
    };
  }

  const tierPrices = getTierPrices(store);
  const seatMap = new Map(STADIUM_SEATS.map((s) => [s.id, s]));
  const selectedSeats: Seat[] = [];
  for (const id of uniqueSeatIds) {
    const seat = seatMap.get(id);
    if (!seat) {
      return { ok: false, error: `Invalid seat identifier: ${id}` };
    }
    selectedSeats.push({
      ...seat,
      price: getEffectiveSeatPrice(seat, tierPrices),
    });
  }

  const pricing = calculateBookingPrice(selectedSeats);
  const bookingId = `S360-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

  const booking: BookingRecord = {
    bookingId,
    matchId: match.id,
    matchTitle: match.title,
    matchDate: `${match.dateLabel} • ${match.timeLabel}`,
    attendeeName: input.attendeeName.trim(),
    attendeeEmail: input.attendeeEmail.trim(),
    attendeePhone: input.attendeePhone.trim(),
    paymentMethodLabel: input.paymentMethodLabel,
    seatIds: uniqueSeatIds,
    seatSummaries: selectedSeats.map((s) => ({
      seatId: s.id,
      standName: s.standName,
      blockId: s.blockId,
      tierLabel: s.tierLabel,
      row: s.row,
      seatNumber: s.seatNumber,
      price: s.price,
    })),
    subtotal: pricing.subtotal,
    convenienceFee: pricing.convenienceFee,
    totalAmount: pricing.totalAmount,
    createdAt: new Date().toISOString(),
    isDemo: true,
  };

  if (store) {
    const existing = getSavedBookings(store);
    store.setItem(BOOKINGS_KEY, JSON.stringify([booking, ...existing]));
    clearDraftSelection(store);
  }

  return { ok: true, booking };
}

export function deleteDemoBooking(
  bookingId: string,
  storage?: Storage | null
): BookingRecord[] {
  const store = storage === undefined ? safeGetStorage() : storage;
  const next = getSavedBookings(store).filter((b) => b.bookingId !== bookingId);
  if (store) {
    store.setItem(BOOKINGS_KEY, JSON.stringify(next));
  }
  return next;
}

export function resetAllDemoBookings(storage?: Storage | null): void {
  const store = storage === undefined ? safeGetStorage() : storage;
  if (!store) return;
  store.removeItem(BOOKINGS_KEY);
  store.removeItem(DRAFT_SELECTION_KEY);
}
