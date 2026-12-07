"use client";

import Link from "next/link";
import {
  ArrowRight,
  Armchair,
  Eye,
  Trash2,
  Ticket,
} from "lucide-react";
import type { Seat } from "@/types/stadium";
import { calculateBookingPrice, formatINR } from "@/lib/pricing";

interface SeatInspectorBarProps {
  matchId: string;
  selectedSeats: Seat[];
  activeViewSeatId: string | null;
  onFocusSeatView: (seat: Seat) => void;
  onRemoveSeat: (seatId: string) => void;
  onClearAll: () => void;
}

export function SeatInspectorBar({
  matchId,
  selectedSeats,
  activeViewSeatId,
  onFocusSeatView,
  onRemoveSeat,
  onClearAll,
}: SeatInspectorBarProps) {
  const pricing = calculateBookingPrice(selectedSeats);

  return (
    <aside className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#11131a] p-4">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Armchair className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-extrabold text-white">
              Selected Seats ({selectedSeats.length}/8)
            </h2>
          </div>
          {selectedSeats.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-[11px] font-semibold text-slate-400 hover:text-red-400"
            >
              Clear All
            </button>
          )}
        </div>

        {selectedSeats.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#090b10] p-5 text-center">
            <Ticket className="mx-auto mb-2 h-6 w-6 text-slate-500" />
            <p className="text-xs font-semibold text-slate-300">
              No seats selected yet
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Click any red or blue seat in the 3D stadium to lock it and
              preview the pitch from that seat.
            </p>
          </div>
        ) : (
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {selectedSeats.map((seat) => {
              const isViewing = activeViewSeatId === seat.id;
              return (
                <div
                  key={seat.id}
                  className={`rounded-xl border p-3 transition ${
                    isViewing
                      ? "border-sky-500/60 bg-sky-500/10"
                      : "border-white/10 bg-[#090b10]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-extrabold text-emerald-300">
                          {seat.id}
                        </span>
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          Selected
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-bold text-white">
                        {seat.standName} • Block {seat.blockId}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {seat.tierLabel} • Row {seat.row}, Seat{" "}
                        {seat.seatNumber}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-orange-300">
                      {formatINR(seat.price)}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onFocusSeatView(seat)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-bold text-sky-200 transition hover:bg-sky-500/20"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {isViewing ? "Viewing Pitch" : "View From Seat"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSeat(seat.id)}
                      aria-label={`Remove seat ${seat.id}`}
                      className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 transition hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Price Breakdown & Checkout CTA */}
      <div className="border-t border-white/10 pt-4">
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Seats Subtotal ({pricing.seatCount})</span>
            <span className="font-mono font-semibold text-slate-200">
              {formatINR(pricing.subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Demo Booking Fee (6%)</span>
            <span className="font-mono font-semibold text-slate-200">
              {formatINR(pricing.convenienceFee)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-sm font-extrabold text-white">
            <span>Booking Total</span>
            <span className="font-mono text-base text-orange-400">
              {formatINR(pricing.totalAmount)}
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <Link
            href={
              selectedSeats.length > 0
                ? `/booking-summary?matchId=${encodeURIComponent(matchId)}`
                : "#"
            }
            aria-disabled={selectedSeats.length === 0}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition ${
              selectedSeats.length > 0
                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/20 hover:from-orange-400 hover:to-orange-500"
                : "pointer-events-none border border-white/10 bg-white/5 text-slate-500"
            }`}
          >
            Continue to Booking Summary
            <ArrowRight className="h-4 w-4" />
          </Link>

          {selectedSeats.length > 0 && (
            <Link
              href={`/seat-view?matchId=${encodeURIComponent(matchId)}&seatId=${encodeURIComponent(
                activeViewSeatId ?? selectedSeats[0].id
              )}`}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-bold text-slate-200 transition hover:bg-white/10"
            >
              <Eye className="h-3.5 w-3.5 text-sky-400" />
              Open Fullscreen Seat View
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
