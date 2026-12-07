"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Compass, Eye, RotateCcw } from "lucide-react";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import { getDraftSelection } from "@/lib/bookingStore";
import {
  AERIAL_OVERVIEW_POSE,
  getSeatSpectatorCamera,
} from "@/lib/seatViewCamera";
import { formatINR } from "@/lib/pricing";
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
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
        <p className="mt-3 text-xs font-semibold text-slate-400">
          Positioning camera at spectator seat...
        </p>
      </div>
    ),
  }
);

function SeatViewContent() {
  const searchParams = useSearchParams();
  const querySeatId = searchParams.get("seatId");
  const queryMatchId = searchParams.get("matchId");

  const seatMap = useMemo(
    () => new Map(STADIUM_SEATS.map((s) => [s.id, s])),
    []
  );

  const [activeSeatId, setActiveSeatId] = useState<string>(
    querySeatId && seatMap.has(querySeatId)
      ? querySeatId
      : "N1-T1-R2-S02"
  );
  const [draftSeatIds, setDraftSeatIds] = useState<string[]>([]);
  const [matchId, setMatchId] = useState<string>(
    queryMatchId ?? "cpc-2026-m01"
  );
  const [isAerial, setIsAerial] = useState(false);
  const [transitionKey, setTransitionKey] = useState(0);

  useEffect(() => {
    const draft = getDraftSelection();
    if (draft) {
      if (!queryMatchId) setMatchId(draft.matchId);
      setDraftSeatIds(draft.seatIds);
      if (!querySeatId && draft.activeSeatId && seatMap.has(draft.activeSeatId)) {
        setActiveSeatId(draft.activeSeatId);
      }
    }
  }, [queryMatchId, querySeatId, seatMap]);

  const activeSeat = seatMap.get(activeSeatId) ?? STADIUM_SEATS[0];
  const spectatorPose = useMemo(
    () => getSeatSpectatorCamera(activeSeat),
    [activeSeat]
  );

  const selectedSet = useMemo(
    () => new Set(draftSeatIds.length > 0 ? draftSeatIds : [activeSeat.id]),
    [draftSeatIds, activeSeat.id]
  );

  const activePose = isAerial ? AERIAL_OVERVIEW_POSE : spectatorPose;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="blue">
              <Eye className="h-3.5 w-3.5" />
              Spectator Sightline Experience
            </Badge>
            <Badge variant="orange">{activeSeat.id}</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            {activeSeat.standName} • Block {activeSeat.blockId}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {activeSeat.tierLabel} • Row {activeSeat.row}, Seat{" "}
            {activeSeat.seatNumber} • {formatINR(activeSeat.price)} • 3D
            Position ({activeSeat.position.join(", ")})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setIsAerial((prev) => !prev);
              setTransitionKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-2.5 text-xs font-bold text-sky-200 transition hover:bg-sky-500/25"
          >
            {isAerial ? (
              <>
                <Eye className="h-4 w-4" />
                Back to Seat View
              </>
            ) : (
              <>
                <RotateCcw className="h-4 w-4" />
                Return to Aerial View
              </>
            )}
          </button>

          <Link
            href={`/matches/${encodeURIComponent(matchId)}/seats`}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-orange-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Seat Selection
          </Link>
        </div>
      </div>

      {/* Seat Switcher Pills if user selected multiple seats */}
      {draftSeatIds.length > 1 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400">
            Your Selected Seats:
          </span>
          {draftSeatIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveSeatId(id);
                setIsAerial(false);
                setTransitionKey((k) => k + 1);
              }}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition ${
                id === activeSeat.id && !isAerial
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-200"
                  : "border-white/10 bg-[#11131a] text-slate-300 hover:border-white/25"
              }`}
            >
              {id}
            </button>
          ))}
        </div>
      )}

      <div className="relative h-[540px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#050811] shadow-2xl lg:h-[640px]">
        <StadiumCanvas
          cameraPosition={activePose.position}
          cameraTarget={activePose.target}
          transitionKey={transitionKey}
          isSeatView={!isAerial}
          selectedSeatIds={selectedSet}
        />

        <div className="pointer-events-none absolute bottom-4 left-4 rounded-2xl border border-white/10 bg-[#090c14]/85 px-4 py-2.5 text-xs text-slate-300 backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5 font-bold text-sky-400">
            <Compass className="h-3.5 w-3.5" />
            {isAerial ? "Aerial Overview" : "Eye-Level Pitch Perspective"}
          </span>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {isAerial
              ? "Your selected seat remains highlighted in emerald green."
              : "Drag gently to look left/right across the outfield and floodlights."}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SeatViewPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-400">
          Loading spectator seat perspective...
        </div>
      }
    >
      <SeatViewContent />
    </Suspense>
  );
}
