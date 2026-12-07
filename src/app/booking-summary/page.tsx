"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Eye,
  MapPin,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { Seat } from "@/types/stadium";
import { STADIUM_NAME, UPCOMING_MATCHES } from "@/data/matches";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import {
  getBookedSeatIdsForMatch,
  getDraftSelection,
  saveDraftSelection,
} from "@/lib/bookingStore";
import { calculateBookingPrice, formatINR } from "@/lib/pricing";
import { getEffectiveSeatPrice, getTierPrices } from "@/lib/adminConfigStore";
import { Badge } from "@/components/ui/Badge";

function BookingSummaryContent() {
  const searchParams = useSearchParams();
  const queryMatchId = searchParams.get("matchId");

  const [matchId, setMatchId] = useState<string>(
    queryMatchId ?? UPCOMING_MATCHES[0].id
  );
  const [seatIds, setSeatIds] = useState<string[]>([]);
  const [bookedIds, setBookedIds] = useState<Set<string>>(() => new Set());
  const [loaded, setLoaded] = useState(false);

  const seatMap = useMemo(() => {
    const prices = loaded ? getTierPrices() : undefined;
    return new Map(
      STADIUM_SEATS.map((s) => [
        s.id,
        { ...s, price: getEffectiveSeatPrice(s, prices) },
      ])
    );
  }, [loaded]);

  useEffect(() => {
    const draft = getDraftSelection();
    const resolvedMatchId =
      queryMatchId ?? draft?.matchId ?? UPCOMING_MATCHES[0].id;
    setMatchId(resolvedMatchId);
    setBookedIds(getBookedSeatIdsForMatch(resolvedMatchId));

    if (draft && draft.matchId === resolvedMatchId) {
      setSeatIds(draft.seatIds.filter((id) => seatMap.has(id)));
    } else {
      setSeatIds([]);
    }
    setLoaded(true);
  }, [queryMatchId, seatMap]);

  const match =
    UPCOMING_MATCHES.find((m) => m.id === matchId) ?? UPCOMING_MATCHES[0];

  const selectedSeats = useMemo(
    () =>
      seatIds
        .map((id) => seatMap.get(id))
        .filter((s): s is Seat => Boolean(s)),
    [seatIds, seatMap]
  );

  const conflictingSeatIds = useMemo(
    () => seatIds.filter((id) => bookedIds.has(id)),
    [seatIds, bookedIds]
  );

  const availableSelectedSeats = useMemo(
    () => selectedSeats.filter((s) => !bookedIds.has(s.id)),
    [selectedSeats, bookedIds]
  );

  const pricing = calculateBookingPrice(availableSelectedSeats);

  const handleRemoveSeat = (id: string) => {
    const next = seatIds.filter((s) => s !== id);
    setSeatIds(next);
    saveDraftSelection({
      matchId: match.id,
      seatIds: next,
      activeSeatId: next[0] ?? null,
      updatedAt: new Date().toISOString(),
    });
  };

  if (!loaded) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-400">
        Loading booking summary...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="orange" className="mb-2">
            Step 2 of 3 • Review Selection
          </Badge>
          <h1 className="text-3xl font-extrabold text-white">
            Booking Summary
          </h1>
        </div>

        <Link
          href={`/matches/${encodeURIComponent(match.id)}/seats`}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Modify Seats in 3D
        </Link>
      </div>

      {conflictingSeatIds.length > 0 && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <div>
            <p className="font-bold">
              Already Booked Seat Detected ({conflictingSeatIds.join(", ")})
            </p>
            <p className="mt-1 text-red-300/80">
              One or more seats in your selection were already booked in this
              demo environment. Remove them below or return to the 3D stadium
              to choose available seats.
            </p>
          </div>
        </div>
      )}

      {selectedSeats.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#11131a] p-12 text-center">
          <h2 className="text-lg font-bold text-white">
            No seats selected for {match.title}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Explore the 3D cricket stadium and pick at least one available seat
            before proceeding to demo checkout.
          </p>
          <Link
            href={`/matches/${encodeURIComponent(match.id)}/seats`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-xs font-bold text-white transition hover:bg-orange-400"
          >
            Open 3D Seat Selection
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Match & Seat List */}
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-white/10 bg-[#11131a] p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                {match.matchNumber}
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-white">
                {match.title}
              </h2>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-orange-400" />
                  {match.dateLabel} • {match.timeLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-sky-400" />
                  {STADIUM_NAME}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {selectedSeats.map((seat) => {
                const isBookedConflict = bookedIds.has(seat.id);
                return (
                  <div
                    key={seat.id}
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
                      isBookedConflict
                        ? "border-red-500/40 bg-red-500/10"
                        : "border-white/10 bg-[#11131a]"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-emerald-300">
                          {seat.id}
                        </span>
                        <Badge variant="blue">{seat.tierLabel}</Badge>
                        {isBookedConflict && (
                          <Badge variant="orange">Already Booked</Badge>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-white">
                        {seat.standName} • Block {seat.blockId} • Row {seat.row}{" "}
                        • Seat {seat.seatNumber}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-base font-extrabold text-orange-300">
                        {formatINR(seat.price)}
                      </span>
                      <Link
                        href={`/seat-view?matchId=${encodeURIComponent(
                          match.id
                        )}&seatId=${encodeURIComponent(seat.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-bold text-sky-200 hover:bg-sky-500/20"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Sightline
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveSeat(seat.id)}
                        aria-label={`Remove ${seat.id}`}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:border-red-500/40 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Price Breakdown */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-white/10 bg-[#11131a] p-5">
              <h3 className="text-base font-extrabold text-white">
                Price Breakdown
              </h3>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Tickets ({pricing.seatCount})</span>
                  <span className="font-mono font-bold">
                    {formatINR(pricing.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Demo Platform Fee (6%)</span>
                  <span className="font-mono font-bold">
                    {formatINR(pricing.convenienceFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 text-sm font-extrabold text-white">
                  <span>Total Payable (Demo)</span>
                  <span className="font-mono text-lg text-orange-400">
                    {formatINR(pricing.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-sky-500/20 bg-sky-500/5 p-3 text-[11px] text-sky-200">
                <p className="inline-flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />
                  Academic Demo Checkout
                </p>
                <p className="mt-1 text-slate-400">
                  No real payment or credit card info will be requested.
                </p>
              </div>

              <Link
                href={
                  availableSelectedSeats.length > 0 &&
                  conflictingSeatIds.length === 0
                    ? `/checkout?matchId=${encodeURIComponent(match.id)}`
                    : "#"
                }
                aria-disabled={
                  availableSelectedSeats.length === 0 ||
                  conflictingSeatIds.length > 0
                }
                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold transition ${
                  availableSelectedSeats.length > 0 &&
                  conflictingSeatIds.length === 0
                    ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/20 hover:from-orange-400 hover:to-orange-500"
                    : "pointer-events-none border border-white/10 bg-white/5 text-slate-500"
                }`}
              >
                Proceed to Demo Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookingSummaryPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-400">
          Loading booking summary...
        </div>
      }
    >
      <BookingSummaryContent />
    </Suspense>
  );
}
