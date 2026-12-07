"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Armchair,
  Camera,
  Compass,
  Layers,
  MousePointerClick,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  EXPLORE_CAMERA_PRESETS,
  STADIUM_SEATS,
  type CameraPreset,
} from "@/lib/stadiumLayout";
import type { Seat } from "@/types/stadium";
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
        <p className="mt-3 text-xs font-semibold tracking-wide text-slate-400">
          Building 3D Crescent Oval Arena (822 seats)...
        </p>
      </div>
    ),
  }
);

export default function ExplorePage() {
  const [activePreset, setActivePreset] = useState<CameraPreset>(
    EXPLORE_CAMERA_PRESETS[0]
  );
  const [transitionKey, setTransitionKey] = useState(0);
  const [hoveredSeat, setHoveredSeat] = useState<Seat | null>(null);

  const selectPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    setTransitionKey((k) => k + 1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="orange">
              <Compass className="h-3.5 w-3.5" />
              Interactive WebGL 3D Arena
            </Badge>
            <Badge variant="blue">
              <Layers className="h-3.5 w-3.5" />
              {STADIUM_SEATS.length} Instanced Seats • 3 Tiers
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Explore Crescent Oval Arena in 3D
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Drag to orbit, scroll to zoom, right-click to pan, and hover over
            individual red or blue seats to inspect live coordinates.
          </p>
        </div>

        <Link
          href="/seats"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 transition hover:from-orange-400 hover:to-orange-500 md:self-auto"
        >
          <Armchair className="h-4 w-4" />
          Go to Seat Booking
        </Link>
      </div>

      {/* Camera Preset Toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
          <Camera className="h-3.5 w-3.5 text-sky-400" />
          Camera Angles:
        </span>
        {EXPLORE_CAMERA_PRESETS.map((preset) => {
          const isActive = activePreset.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(preset)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? "border-orange-500/60 bg-orange-500/15 text-orange-200"
                  : "border-white/10 bg-[#11131a] text-slate-300 hover:border-white/25 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => selectPreset(EXPLORE_CAMERA_PRESETS[0])}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Aerial View
        </button>
      </div>

      {/* Main 3D Viewport */}
      <div className="relative h-[540px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#050811] shadow-2xl lg:h-[640px]">
        <StadiumCanvas
          cameraPosition={activePreset.position}
          cameraTarget={activePreset.target}
          transitionKey={transitionKey}
          hoveredSeatId={hoveredSeat?.id ?? null}
          onSeatHover={setHoveredSeat}
        />

        {/* Top-Left Camera Context Pill */}
        <div className="pointer-events-none absolute top-4 left-4 rounded-2xl border border-white/10 bg-[#090c14]/85 px-4 py-2.5 backdrop-blur-md">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
            {activePreset.label}
          </p>
          <p className="text-xs text-slate-300">{activePreset.description}</p>
        </div>

        {/* Top-Right Hover Seat Inspector HUD (hidden on narrow mobile screens to avoid overlapping camera badge) */}
        <div className="pointer-events-none absolute top-4 right-4 hidden w-64 rounded-2xl border border-white/10 bg-[#090c14]/90 p-3.5 backdrop-blur-md sm:block">
          {hoveredSeat ? (
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-amber-300">
                  {hoveredSeat.id}
                </span>
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white">
                  ₹{hoveredSeat.price.toLocaleString("en-IN")}
                </span>
              </div>
              <p className="mt-1 text-xs font-bold text-white">
                {hoveredSeat.standName} • Block {hoveredSeat.blockId}
              </p>
              <p className="text-[11px] text-slate-400">
                {hoveredSeat.tierLabel} • Row {hoveredSeat.row}, Seat{" "}
                {hoveredSeat.seatNumber}
              </p>
              <p className="mt-1.5 font-mono text-[10px] text-sky-400">
                XYZ: ({hoveredSeat.position.join(", ")})
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <MousePointerClick className="h-4 w-4 shrink-0 text-sky-400" />
              <span>
                Hover any red or blue seat in 3D to inspect its block, tier,
                and coordinates.
              </span>
            </div>
          )}
        </div>

        {/* Bottom-Left Controls & Color Legend */}
        <div className="pointer-events-none absolute bottom-4 left-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#090c14]/85 px-4 py-2.5 text-[11px] text-slate-300 backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
            Lower Bowl &amp; VIP (Red)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
            Mid Club &amp; Upper (Blue)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Hovered Seat
          </span>
        </div>
      </div>

      {/* Architectural Breakdown Footer Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-4">
          <p className="text-xs font-bold text-orange-400">
            Oval Turf &amp; 22-Yard Pitch
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Mowed grass rings, 30-yard circle, cushioned boundary rope, white
            creases, and wooden stumps with bails.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-4">
          <p className="text-xs font-bold text-sky-400">
            3 Curved Tiers &amp; Aisles
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Procedural stepped oval bowls across 8 stands and 24 blocks separated
            by illuminated radial staircases.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-4">
          <p className="text-xs font-bold text-orange-400">
            {STADIUM_SEATS.length} InstancedMesh Seats
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Molded L-shaped red and blue seats rendered in a single GPU draw
            call with per-seat raycasting.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-4">
          <p className="inline-flex items-center gap-1 text-xs font-bold text-sky-400">
            <Sparkles className="h-3.5 w-3.5" />
            VIP Pavilion &amp; 6 Floodlights
          </p>
          <p className="mt-1 text-xs text-slate-400">
            North glass hospitality lounge, cantilevered canopy roof ring, and
            6 LED towers casting turf shadows.
          </p>
        </div>
      </div>
    </div>
  );
}
