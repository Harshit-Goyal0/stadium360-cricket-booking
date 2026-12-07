"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { FIELD_RX, FIELD_RZ, getOvalPoint } from "@/lib/stadiumLayout";
import {
  createOvalDiscGeometry,
  createOvalRingGeometry,
} from "@/lib/ovalGeometry";

function WicketSet({ z }: { z: number }) {
  const stumpPositions = [-0.15, 0, 0.15];
  return (
    <group position={[0, 0.03, z]}>
      {stumpPositions.map((x, idx) => (
        <mesh key={idx} position={[x, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.68, 10]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.45} />
        </mesh>
      ))}
      {/* Two bails on top */}
      <mesh position={[-0.075, 0.695, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 0.14, 8]} />
        <meshStandardMaterial color="#fde68a" roughness={0.4} />
      </mesh>
      <mesh position={[0.075, 0.695, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 0.14, 8]} />
        <meshStandardMaterial color="#fde68a" roughness={0.4} />
      </mesh>
    </group>
  );
}

export function CricketField() {
  const geometries = useMemo(() => {
    const outfield = createOvalDiscGeometry(FIELD_RX, FIELD_RZ, 96);
    const mowedBand1 = createOvalRingGeometry(-22, -15, 96);
    const mowedBand2 = createOvalRingGeometry(-9, -3.5, 96);
    const innerCircleLine = createOvalRingGeometry(-15.5, -15.32, 96);
    const boundaryLine = createOvalRingGeometry(-2.7, -2.45, 96);
    const trackApron = createOvalRingGeometry(0, 4.0, 96);

    return {
      outfield,
      mowedBand1,
      mowedBand2,
      innerCircleLine,
      boundaryLine,
      trackApron,
    };
  }, []);

  // Boundary rope segments (64 alternating orange & white cushions)
  const ropeSegments = useMemo(() => {
    const count = 64;
    const items: Array<{
      position: [number, number, number];
      rotationY: number;
      isOrange: boolean;
    }> = [];

    for (let i = 0; i < count; i++) {
      const a1 = (i / count) * Math.PI * 2;
      const a2 = ((i + 1) / count) * Math.PI * 2;
      const midA = (a1 + a2) / 2;
      const p1 = getOvalPoint(-2.15, a1);
      const p2 = getOvalPoint(-2.15, a2);
      const mid = getOvalPoint(-2.15, midA);
      const rotY = Math.atan2(p2.x - p1.x, p2.z - p1.z);

      items.push({
        position: [mid.x, 0.12, mid.z],
        rotationY: rotY,
        isOrange: i % 2 === 0,
      });
    }
    return items;
  }, []);

  return (
    <group name="CricketField">
      {/* Perimeter track apron between grass and Tier 1 wall */}
      <mesh
        geometry={geometries.trackApron}
        position={[0, 0.01, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#1e2430" roughness={0.92} />
      </mesh>

      {/* Main Green Oval Outfield */}
      <mesh geometry={geometries.outfield} position={[0, 0.015, 0]} receiveShadow>
        <meshStandardMaterial color="#156b38" roughness={0.88} metalness={0.02} />
      </mesh>

      {/* Concentric Mowed Turf Contrast Bands */}
      <mesh
        geometry={geometries.mowedBand1}
        position={[0, 0.018, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#1a7d42" roughness={0.88} />
      </mesh>
      <mesh
        geometry={geometries.mowedBand2}
        position={[0, 0.018, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#1a7d42" roughness={0.88} />
      </mesh>

      {/* 30-Yard Inner Fielding Circle */}
      <mesh geometry={geometries.innerCircleLine} position={[0, 0.022, 0]}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>

      {/* White Boundary Line */}
      <mesh geometry={geometries.boundaryLine} position={[0, 0.022, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>

      {/* Boundary Rope Cushions */}
      {ropeSegments.map((seg, idx) => (
        <mesh
          key={idx}
          position={seg.position}
          rotation={[0, seg.rotationY, 0]}
          castShadow
        >
          <boxGeometry args={[0.26, 0.2, 2.75]} />
          <meshStandardMaterial
            color={seg.isOrange ? "#f97316" : "#f8fafc"}
            roughness={0.55}
          />
        </mesh>
      ))}

      {/* Central 22-Yard Cricket Pitch */}
      <mesh position={[0, 0.028, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.03, 14.5]} />
        <meshStandardMaterial color="#c9aa7c" roughness={0.92} />
      </mesh>

      {/* Pitch Crease Markings (North & South ends) */}
      {[-6.0, 6.0].map((zEnd) => {
        const dir = zEnd > 0 ? -1 : 1;
        return (
          <group key={zEnd} position={[0, 0.046, zEnd]}>
            {/* Bowling crease */}
            <mesh>
              <boxGeometry args={[2.0, 0.005, 0.05]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {/* Popping crease (4 ft in front) */}
            <mesh position={[0, 0, dir * 0.95]}>
              <boxGeometry args={[2.4, 0.005, 0.05]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {/* Return creases */}
            <mesh position={[-0.95, 0, dir * 0.3]}>
              <boxGeometry args={[0.05, 0.005, 1.4]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.95, 0, dir * 0.3]}>
              <boxGeometry args={[0.05, 0.005, 1.4]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          </group>
        );
      })}

      {/* Wooden Wickets at Both Ends */}
      <WicketSet z={-6.0} />
      <WicketSet z={6.0} />
    </group>
  );
}
