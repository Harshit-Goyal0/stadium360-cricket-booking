"use client";

import type { Seat } from "@/types/stadium";
import { CricketField } from "@/components/stadium/CricketField";
import { StadiumStructure } from "@/components/stadium/StadiumStructure";
import { VIPPavilion } from "@/components/stadium/VIPPavilion";
import { RoofAndFloodlights } from "@/components/stadium/RoofAndFloodlights";
import { SeatInstances } from "@/components/stadium/SeatInstances";
import { CameraRig } from "@/components/stadium/CameraRig";

export interface StadiumSceneProps {
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  transitionKey?: number | string;
  isSeatView?: boolean;
  selectedSeatIds?: Set<string>;
  bookedSeatIds?: Set<string>;
  hoveredSeatId?: string | null;
  highlightedStandId?: string | null;
  highlightedBlockId?: string | null;
  onSeatHover?: (seat: Seat | null) => void;
  onSeatClick?: (seat: Seat) => void;
  minDistance?: number;
}

export function StadiumScene({
  cameraPosition,
  cameraTarget,
  transitionKey,
  isSeatView = false,
  selectedSeatIds,
  bookedSeatIds,
  hoveredSeatId,
  highlightedStandId,
  highlightedBlockId,
  onSeatHover,
  onSeatClick,
  minDistance = 8,
}: StadiumSceneProps) {
  return (
    <>
      <color attach="background" args={["#050811"]} />
      <fog attach="fog" args={["#050811", 125, 260]} />

      {/* Outer dark ground plane surrounding the stadium */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 0]}
        receiveShadow
      >
        <circleGeometry args={[170, 64]} />
        <meshStandardMaterial color="#090c14" roughness={0.95} />
      </mesh>

      <RoofAndFloodlights />
      <CricketField />
      <StadiumStructure />
      <VIPPavilion />
      <SeatInstances
        selectedSeatIds={selectedSeatIds}
        bookedSeatIds={bookedSeatIds}
        hoveredSeatId={hoveredSeatId}
        highlightedStandId={highlightedStandId}
        highlightedBlockId={highlightedBlockId}
        onSeatHover={onSeatHover}
        onSeatClick={onSeatClick}
      />

      <CameraRig
        cameraPosition={cameraPosition}
        cameraTarget={cameraTarget}
        transitionKey={transitionKey}
        isSeatView={isSeatView}
        minDistance={minDistance}
      />
    </>
  );
}
