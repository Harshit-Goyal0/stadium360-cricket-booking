"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Seat } from "@/types/stadium";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";

interface SeatInstancesProps {
  seats?: Seat[];
  selectedSeatIds?: Set<string>;
  bookedSeatIds?: Set<string>;
  hoveredSeatId?: string | null;
  highlightedStandId?: string | null;
  highlightedBlockId?: string | null;
  onSeatHover?: (seat: Seat | null) => void;
  onSeatClick?: (seat: Seat) => void;
}

const COLOR_RED = new THREE.Color("#dc2626");
const COLOR_BLUE = new THREE.Color("#0284c7");
const COLOR_RED_DIM = new THREE.Color("#521b22");
const COLOR_BLUE_DIM = new THREE.Color("#13334c");
const COLOR_SELECTED = new THREE.Color("#10b981");
const COLOR_HOVER = new THREE.Color("#f59e0b");
const COLOR_BOOKED = new THREE.Color("#334155");

/**
 * Renders all ~822 individual stadium seats in a single GPU InstancedMesh
 * and handles 3D raycasting for hover and click selection.
 */
export function SeatInstances({
  seats = STADIUM_SEATS,
  selectedSeatIds,
  bookedSeatIds,
  hoveredSeatId = null,
  highlightedStandId = null,
  highlightedBlockId = null,
  onSeatHover,
  onSeatClick,
}: SeatInstancesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  // Build one L-shaped molded stadium seat geometry (cushion + backrest)
  const seatGeometry = useMemo(() => {
    const cushion = new THREE.BoxGeometry(0.68, 0.14, 0.52);
    cushion.translate(0, 0.18, 0.04);

    const backrest = new THREE.BoxGeometry(0.68, 0.56, 0.12);
    backrest.rotateX(-0.14);
    backrest.translate(0, 0.48, -0.2);

    const merged = mergeGeometries([cushion, backrest], false);
    cushion.dispose();
    backrest.dispose();
    return merged;
  }, []);

  // Position and rotate every seat instance once
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < seats.length; i++) {
      const seat = seats[i];
      dummy.position.set(seat.position[0], seat.position[1], seat.position[2]);
      dummy.rotation.set(0, seat.rotationY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [seats]);

  // Update per-instance colors whenever selection, hover, filter, or bookings change
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const hasFilter = Boolean(highlightedStandId || highlightedBlockId);

    for (let i = 0; i < seats.length; i++) {
      const seat = seats[i];
      const isBooked = bookedSeatIds?.has(seat.id) ?? false;
      const isSelected = selectedSeatIds?.has(seat.id) ?? false;
      const isHovered = hoveredSeatId === seat.id;

      let targetColor: THREE.Color;
      if (isHovered && !isBooked) {
        targetColor = COLOR_HOVER;
      } else if (isSelected) {
        targetColor = COLOR_SELECTED;
      } else if (isBooked) {
        targetColor = COLOR_BOOKED;
      } else {
        const matchesFilter =
          (!highlightedStandId || seat.standId === highlightedStandId) &&
          (!highlightedBlockId || seat.blockId === highlightedBlockId);

        if (hasFilter && !matchesFilter) {
          targetColor =
            seat.colorGroup === "red" ? COLOR_RED_DIM : COLOR_BLUE_DIM;
        } else {
          targetColor = seat.colorGroup === "red" ? COLOR_RED : COLOR_BLUE;
        }
      }

      mesh.setColorAt(i, targetColor);
    }

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [
    seats,
    selectedSeatIds,
    bookedSeatIds,
    hoveredSeatId,
    highlightedStandId,
    highlightedBlockId,
  ]);

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (typeof e.instanceId !== "number") return;
    const seat = seats[e.instanceId];
    if (seat) {
      document.body.style.cursor = bookedSeatIds?.has(seat.id)
        ? "not-allowed"
        : "pointer";
      onSeatHover?.(seat);
    }
  };

  const handlePointerOut = () => {
    document.body.style.cursor = "auto";
    onSeatHover?.(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (typeof e.instanceId !== "number") return;
    const seat = seats[e.instanceId];
    if (seat) {
      onSeatClick?.(seat);
    }
  };

  return (
    <instancedMesh
      ref={meshRef}
      args={[seatGeometry, undefined, seats.length]}
      castShadow
      receiveShadow
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* White base color ensures instanceColor renders accurately without tinting */}
      <meshStandardMaterial color="#ffffff" roughness={0.48} metalness={0.1} />
    </instancedMesh>
  );
}
