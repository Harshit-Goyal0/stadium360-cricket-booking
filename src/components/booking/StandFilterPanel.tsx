"use client";

import { Filter, Layers, MapPin, RotateCcw } from "lucide-react";
import type { Seat, SeatTier } from "@/types/stadium";
import { STAND_DEFINITIONS } from "@/lib/stadiumLayout";
import { formatINR } from "@/lib/pricing";

interface StandFilterPanelProps {
  selectedStandId: string | null;
  selectedBlockId: string | null;
  selectedTier: SeatTier | null;
  onSelectStand: (standId: string | null) => void;
  onSelectBlock: (blockId: string | null) => void;
  onSelectTier: (tier: SeatTier | null) => void;
  onResetFilters: () => void;
  filteredSeats: Seat[];
  bookedSeatIds: Set<string>;
  selectedSeatIds: Set<string>;
  onQuickSeatPick: (seat: Seat) => void;
}

const TIER_FILTERS: Array<{ id: SeatTier; label: string; color: string }> = [
  { id: "vip", label: "VIP Pavilion", color: "bg-orange-500" },
  { id: "lower", label: "Tier 1 Red", color: "bg-red-600" },
  { id: "mid", label: "Tier 2 Blue", color: "bg-sky-500" },
  { id: "upper", label: "Tier 3 Upper", color: "bg-indigo-400" },
];

export function StandFilterPanel({
  selectedStandId,
  selectedBlockId,
  selectedTier,
  onSelectStand,
  onSelectBlock,
  onSelectTier,
  onResetFilters,
  filteredSeats,
  bookedSeatIds,
  selectedSeatIds,
  onQuickSeatPick,
}: StandFilterPanelProps) {
  const activeStand = STAND_DEFINITIONS.find((s) => s.id === selectedStandId);

  const availableCount = filteredSeats.filter(
    (s) => !bookedSeatIds.has(s.id) && !selectedSeatIds.has(s.id)
  ).length;
  const bookedCount = filteredSeats.filter((s) =>
    bookedSeatIds.has(s.id)
  ).length;

  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#11131a] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-orange-400" />
          <h2 className="text-sm font-extrabold text-white">
            Stand &amp; Block Filter
          </h2>
        </div>
        {(selectedStandId || selectedBlockId || selectedTier) && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400 hover:text-sky-300"
          >
            <RotateCcw className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Stand Selector */}
      <div>
        <label
          htmlFor="stand-select"
          className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400"
        >
          <MapPin className="h-3 w-3 text-sky-400" />
          Select Stand
        </label>
        <select
          id="stand-select"
          value={selectedStandId ?? ""}
          onChange={(e) => {
            const val = e.target.value || null;
            onSelectStand(val);
            onSelectBlock(null);
          }}
          className="w-full rounded-xl border border-white/10 bg-[#090b10] px-3 py-2.5 text-xs font-semibold text-white outline-none focus:border-orange-500"
        >
          <option value="">All 8 Stands (Full Stadium)</option>
          {STAND_DEFINITIONS.map((stand) => (
            <option key={stand.id} value={stand.id}>
              {stand.name} ({stand.shortCode})
            </option>
          ))}
        </select>
      </div>

      {/* Block Chips (when a stand is chosen) */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Block Number
        </p>
        {activeStand ? (
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => onSelectBlock(null)}
              className={`rounded-lg border px-2 py-1.5 text-xs font-bold transition ${
                selectedBlockId === null
                  ? "border-orange-500/60 bg-orange-500/15 text-orange-200"
                  : "border-white/10 bg-[#090b10] text-slate-400 hover:text-white"
              }`}
            >
              All
            </button>
            {activeStand.blockCodes.map((blk) => (
              <button
                key={blk}
                type="button"
                onClick={() =>
                  onSelectBlock(selectedBlockId === blk ? null : blk)
                }
                className={`rounded-lg border px-2 py-1.5 font-mono text-xs font-bold transition ${
                  selectedBlockId === blk
                    ? "border-sky-500 bg-sky-500/20 text-sky-200"
                    : "border-white/10 bg-[#090b10] text-slate-300 hover:border-white/25"
                }`}
              >
                {blk}
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-white/10 bg-[#090b10]/60 px-3 py-2 text-[11px] text-slate-500">
            Choose a stand above to filter individual blocks.
          </p>
        )}
      </div>

      {/* Tier Filter */}
      <div>
        <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <Layers className="h-3 w-3 text-orange-400" />
          Seating Tier
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {TIER_FILTERS.map((tf) => {
            const active = selectedTier === tf.id;
            return (
              <button
                key={tf.id}
                type="button"
                onClick={() => onSelectTier(active ? null : tf.id)}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] font-semibold transition ${
                  active
                    ? "border-orange-500/60 bg-orange-500/15 text-white"
                    : "border-white/10 bg-[#090b10] text-slate-300 hover:border-white/25"
                }`}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${tf.color}`} />
                <span className="truncate">{tf.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability Summary for Current Filter */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#090b10] p-3 text-center">
        <div>
          <p className="font-mono text-sm font-extrabold text-emerald-400">
            {availableCount}
          </p>
          <p className="text-[10px] font-semibold uppercase text-slate-400">
            Available
          </p>
        </div>
        <div>
          <p className="font-mono text-sm font-extrabold text-slate-400">
            {bookedCount}
          </p>
          <p className="text-[10px] font-semibold uppercase text-slate-400">
            Booked
          </p>
        </div>
      </div>

      {/* Quick Seat Picker List (for filtered seats) */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-bold uppercase tracking-wider text-slate-400">
            Quick Pick ({filteredSeats.length})
          </span>
          <span className="text-slate-500">Click seat to view &amp; select</span>
        </div>
        <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
          {filteredSeats.slice(0, 36).map((seat) => {
            const isBooked = bookedSeatIds.has(seat.id);
            const isSelected = selectedSeatIds.has(seat.id);
            return (
              <button
                key={seat.id}
                type="button"
                disabled={isBooked}
                onClick={() => onQuickSeatPick(seat)}
                className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                  isBooked
                    ? "cursor-not-allowed border-white/5 bg-white/[0.02] text-slate-600"
                    : isSelected
                      ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                      : "border-white/10 bg-[#090b10] text-slate-200 hover:border-orange-500/50"
                }`}
              >
                <div>
                  <span className="font-mono text-[11px] font-bold">
                    {seat.id}
                  </span>
                  <p className="text-[10px] text-slate-400">
                    Row {seat.row} • Seat {seat.seatNumber} •{" "}
                    {isBooked ? "Booked" : isSelected ? "Selected" : "Available"}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-bold text-orange-300">
                  {formatINR(seat.price)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
