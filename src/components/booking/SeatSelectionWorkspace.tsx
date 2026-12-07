"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Compass,
  Eye,
  MousePointerClick,
  RotateCcw,
} from "lucide-react";
import type { Seat, SeatTier } from "@/types/stadium";
import { UPCOMING_MATCHES } from "@/data/matches";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import {
  getBookedSeatIdsForMatch,
  getDraftSelection,
  getSeatAvailabilityStatus,
  saveDraftSelection,
} from "@/lib/bookingStore";
import { MAX_SEATS_PER_BOOKING, formatINR } from "@/lib/pricing";
import {
  getEffectiveSeatPrice,
  getTierPrices,
  type TierPriceMap,
} from "@/lib/adminConfigStore";
import {
  AERIAL_OVERVIEW_POSE,
  getSeatSpectatorCamera,
  getStandCameraPose,
  type CameraPose,
} from "@/lib/seatViewCamera";
import { StandFilterPanel } from "@/components/booking/StandFilterPanel";
import { SeatInspectorBar } from "@/components/booking/SeatInspectorBar";
import { Badge } from "@/components/ui/Badge";

const StadiumCanvas = dynamic(
  () =>
    import("@/components/stadium/StadiumCanvas").then(
      (mod) => mod.StadiumCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#060912] text-slate-300">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
        <p className="mt-3 text-xs font-semibold text-slate-400">
          Loading interactive 3D stadium seats...
        </p>
      </div>
    ),
  }
);

interface SeatSelectionWorkspaceProps {
  initialMatchId: string;
}

export function SeatSelectionWorkspace({
  initialMatchId,
}: SeatSelectionWorkspaceProps) {
  const router = useRouter();
  const [matchId, setMatchId] = useState(initialMatchId);
  const activeMatch =
    UPCOMING_MATCHES.find((m) => m.id === matchId) ?? UPCOMING_MATCHES[0];

  const [bookedSeatIds, setBookedSeatIds] = useState<Set<string>>(
    () => new Set()
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeViewSeatId, setActiveViewSeatId] = useState<string | null>(null);
  const [hoveredSeat, setHoveredSeat] = useState<Seat | null>(null);

  const [standFilter, setStandFilter] = useState<string | null>(null);
  const [blockFilter, setBlockFilter] = useState<string | null>(null);
  const [tierFilter, setTierFilter] = useState<SeatTier | null>(null);

  const [cameraMode, setCameraMode] = useState<"aerial" | "seat-view">(
    "aerial"
  );
  const [cameraPose, setCameraPose] = useState<CameraPose>(
    AERIAL_OVERVIEW_POSE
  );
  const [transitionKey, setTransitionKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [tierPrices, setTierPrices] = useState<TierPriceMap | undefined>(
    undefined
  );

  useEffect(() => {
    setTierPrices(getTierPrices());
  }, []);

  const pricedSeats = useMemo(
    () =>
      STADIUM_SEATS.map((s) => ({
        ...s,
        price: getEffectiveSeatPrice(s, tierPrices),
      })),
    [tierPrices]
  );

  const seatMap = useMemo(
    () => new Map(pricedSeats.map((s) => [s.id, s])),
    [pricedSeats]
  );

  // Load booked seats + persisted draft seat selection for this match
  useEffect(() => {
    const booked = getBookedSeatIdsForMatch(activeMatch.id);
    setBookedSeatIds(booked);

    const draft = getDraftSelection();
    if (draft && draft.matchId === activeMatch.id) {
      const validIds = draft.seatIds.filter(
        (id) => seatMap.has(id) && !booked.has(id)
      );
      setSelectedIds(validIds);
      setActiveViewSeatId(
        draft.activeSeatId && validIds.includes(draft.activeSeatId)
          ? draft.activeSeatId
          : validIds[0] ?? null
      );
    } else {
      setSelectedIds([]);
      setActiveViewSeatId(null);
    }
  }, [activeMatch.id, seatMap]);

  // Persist draft selection whenever selected seats change
  useEffect(() => {
    saveDraftSelection({
      matchId: activeMatch.id,
      seatIds: selectedIds,
      activeSeatId: activeViewSeatId,
      updatedAt: new Date().toISOString(),
    });
  }, [activeMatch.id, selectedIds, activeViewSeatId]);

  const selectedSeatSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectedSeats = useMemo(
    () =>
      selectedIds
        .map((id) => seatMap.get(id))
        .filter((s): s is Seat => Boolean(s)),
    [selectedIds, seatMap]
  );

  const filteredSeats = useMemo(() => {
    return pricedSeats.filter((seat) => {
      if (standFilter && seat.standId !== standFilter) return false;
      if (blockFilter && seat.blockId !== blockFilter) return false;
      if (tierFilter && seat.tier !== tierFilter) return false;
      return true;
    });
  }, [pricedSeats, standFilter, blockFilter, tierFilter]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const flyToSeatView = (seat: Seat) => {
    const pose = getSeatSpectatorCamera(seat);
    setActiveViewSeatId(seat.id);
    setCameraMode("seat-view");
    setCameraPose(pose);
    setTransitionKey((k) => k + 1);
  };

  const returnToAerialOverview = () => {
    setCameraMode("aerial");
    setCameraPose(AERIAL_OVERVIEW_POSE);
    setTransitionKey((k) => k + 1);
  };

  const handleStandChange = (nextStandId: string | null) => {
    setStandFilter(nextStandId);
    setCameraMode("aerial");
    setCameraPose(
      nextStandId ? getStandCameraPose(nextStandId) : AERIAL_OVERVIEW_POSE
    );
    setTransitionKey((k) => k + 1);
  };

  const handleSeatInteraction = (seat: Seat) => {
    if (bookedSeatIds.has(seat.id)) {
      showNotice(`Seat ${seat.id} is already booked for this match.`);
      return;
    }

    const alreadySelected = selectedSeatSet.has(seat.id);
    if (alreadySelected) {
      const next = selectedIds.filter((id) => id !== seat.id);
      setSelectedIds(next);
      if (activeViewSeatId === seat.id) {
        setActiveViewSeatId(next[0] ?? null);
      }
      return;
    }

    if (selectedIds.length >= MAX_SEATS_PER_BOOKING) {
      showNotice(
        `Maximum ${MAX_SEATS_PER_BOOKING} seats can be selected per demo booking.`
      );
      return;
    }

    const next = [...selectedIds, seat.id];
    setSelectedIds(next);
    // Automatically animate camera into the newly selected seat's perspective!
    flyToSeatView(seat);
  };

  const activeViewSeat = activeViewSeatId
    ? seatMap.get(activeViewSeatId) ?? null
    : null;

  const hoveredStatus = hoveredSeat
    ? getSeatAvailabilityStatus(
        hoveredSeat.id,
        bookedSeatIds,
        selectedSeatSet
      )
    : null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Match Context & Switcher Bar */}
      <div className="mb-5 flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#11131a] p-4 md:flex-row md:items-center">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Badge variant="orange">{activeMatch.matchNumber}</Badge>
            <Badge variant="blue">
              {cameraMode === "seat-view"
                ? "Spectator Seat-View Mode"
                : "Aerial Stadium Overview"}
            </Badge>
          </div>
          <h1 className="text-xl font-extrabold text-white sm:text-2xl">
            {activeMatch.title}
          </h1>
          <p className="text-xs text-slate-400">
            {activeMatch.dateLabel} • {activeMatch.timeLabel} •{" "}
            {activeMatch.venue}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="match-switcher" className="sr-only">
            Switch Match
          </label>
          <select
            id="match-switcher"
            value={activeMatch.id}
            onChange={(e) => {
              const nextId = e.target.value;
              setMatchId(nextId);
              setCameraMode("aerial");
              setCameraPose(AERIAL_OVERVIEW_POSE);
              setTransitionKey((k) => k + 1);
              router.push(`/matches/${nextId}/seats`);
            }}
            className="rounded-xl border border-white/10 bg-[#090b10] px-3.5 py-2.5 text-xs font-semibold text-white outline-none focus:border-orange-500"
          >
            {UPCOMING_MATCHES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.homeTeam.code} vs {m.awayTeam.code} — {m.dateLabel}
              </option>
            ))}
          </select>

          {cameraMode === "seat-view" && (
            <button
              type="button"
              onClick={returnToAerialOverview}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400"
            >
              <RotateCcw className="h-4 w-4" />
              Return to Aerial View
            </button>
          )}
        </div>
      </div>

      {/* Main 3-Column Interactive Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Stand & Block Filtering */}
        <div className="lg:col-span-3">
          <StandFilterPanel
            selectedStandId={standFilter}
            selectedBlockId={blockFilter}
            selectedTier={tierFilter}
            onSelectStand={handleStandChange}
            onSelectBlock={setBlockFilter}
            onSelectTier={setTierFilter}
            onResetFilters={() => {
              setStandFilter(null);
              setBlockFilter(null);
              setTierFilter(null);
              returnToAerialOverview();
            }}
            filteredSeats={filteredSeats}
            bookedSeatIds={bookedSeatIds}
            selectedSeatIds={selectedSeatSet}
            onQuickSeatPick={handleSeatInteraction}
          />
        </div>

        {/* Center: 3D Stadium Viewport */}
        <div className="lg:col-span-6">
          <div className="relative h-[500px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#050811] shadow-2xl lg:h-[620px]">
            <StadiumCanvas
              cameraPosition={cameraPose.position}
              cameraTarget={cameraPose.target}
              transitionKey={transitionKey}
              isSeatView={cameraMode === "seat-view"}
              selectedSeatIds={selectedSeatSet}
              bookedSeatIds={bookedSeatIds}
              hoveredSeatId={hoveredSeat?.id ?? null}
              highlightedStandId={standFilter}
              highlightedBlockId={blockFilter}
              onSeatHover={setHoveredSeat}
              onSeatClick={handleSeatInteraction}
            />

            {/* Top-Left Camera Mode & Return-to-Aerial Overlay */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {cameraMode === "seat-view" && activeViewSeat ? (
                <div className="rounded-2xl border border-sky-500/40 bg-[#090c14]/90 px-4 py-3 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-sky-300">
                    <Eye className="h-4 w-4" />
                    Viewing From Seat {activeViewSeat.id}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    {activeViewSeat.standName} • Block {activeViewSeat.blockId}{" "}
                    • Row {activeViewSeat.row}, Seat {activeViewSeat.seatNumber}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-slate-400">
                    Drag gently to look around toward the pitch
                  </p>
                  <button
                    type="button"
                    onClick={returnToAerialOverview}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-orange-400"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Return to Aerial View
                  </button>
                </div>
              ) : (
                <div className="pointer-events-none rounded-2xl border border-white/10 bg-[#090c14]/85 px-3.5 py-2 backdrop-blur-md">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-orange-400">
                    <Compass className="h-3.5 w-3.5" />
                    3D Seat Selection
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Click any available seat to lock &amp; preview pitch view
                  </p>
                </div>
              )}
            </div>

            {/* Top-Right Raycasted Seat Metadata Card (hidden on narrow mobile screens to prevent overlap) */}
            <div className="pointer-events-none absolute top-4 right-4 hidden w-60 rounded-2xl border border-white/10 bg-[#090c14]/90 p-3 backdrop-blur-md sm:block">
              {hoveredSeat ? (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amber-300">
                      {hoveredSeat.id}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        hoveredStatus === "booked"
                          ? "bg-slate-700 text-slate-300"
                          : hoveredStatus === "selected"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-sky-500/20 text-sky-300"
                      }`}
                    >
                      {hoveredStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-white">
                    {hoveredSeat.standName} • Block {hoveredSeat.blockId}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {hoveredSeat.tierLabel} • R{hoveredSeat.row} S
                    {hoveredSeat.seatNumber}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between font-mono text-[11px]">
                    <span className="text-slate-500">
                      ({hoveredSeat.position[0]}, {hoveredSeat.position[1]},{" "}
                      {hoveredSeat.position[2]})
                    </span>
                    <span className="font-bold text-orange-300">
                      {formatINR(hoveredSeat.price)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <MousePointerClick className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>Hover over seats to inspect ID, status &amp; price.</span>
                </div>
              )}
            </div>

            {/* Toast Notice */}
            {notice && (
              <div className="absolute right-4 bottom-14 left-4 mx-auto flex max-w-md items-center gap-2 rounded-xl border border-amber-500/40 bg-[#1a130b]/95 px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-lg">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                {notice}
              </div>
            )}

            {/* Bottom Legend */}
            <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#090c14]/85 px-3.5 py-2 text-[11px] text-slate-300 backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                Red Bowl / VIP
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                Blue Club / Upper
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                Booked
              </span>
            </div>
          </div>
        </div>

        {/* Right: Selected Seats & Booking Total */}
        <div className="lg:col-span-3">
          <SeatInspectorBar
            matchId={activeMatch.id}
            selectedSeats={selectedSeats}
            activeViewSeatId={activeViewSeatId}
            onFocusSeatView={flyToSeatView}
            onRemoveSeat={(id) => {
              const next = selectedIds.filter((s) => s !== id);
              setSelectedIds(next);
              if (activeViewSeatId === id) {
                setActiveViewSeatId(next[0] ?? null);
              }
            }}
            onClearAll={() => {
              setSelectedIds([]);
              setActiveViewSeatId(null);
              if (cameraMode === "seat-view") {
                returnToAerialOverview();
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
