"use client";

import { useMemo } from "react";
import * as THREE from "three";
import {
  getAisleAngles,
  getOvalPoint,
  TIER_CONFIGS,
} from "@/lib/stadiumLayout";
import {
  createOvalProfileGeometry,
  createOvalRingGeometry,
} from "@/lib/ovalGeometry";

/**
 * Builds the 3 curved concrete seating tiers, outer stadium facade,
 * tier accent fascias, and radial concrete staircases / aisles.
 */
export function StadiumStructure() {
  const geometries = useMemo(() => {
    // Tier 1: Lower Bowl (4 steps)
    const tier1Profile = [
      { offset: 3.6, y: 0 },
      { offset: 3.6, y: 1.4 },
      { offset: 5.2, y: 1.4 },
      { offset: 5.2, y: 2.15 },
      { offset: 6.7, y: 2.15 },
      { offset: 6.7, y: 2.9 },
      { offset: 8.2, y: 2.9 },
      { offset: 8.2, y: 3.65 },
      { offset: 10.6, y: 3.65 },
      { offset: 10.6, y: 0 },
    ];
    const tier1Bowl = createOvalProfileGeometry(tier1Profile, 112);

    // Tier 2: Mid Electric Club (3 steps + cantilevered underside)
    const tier2Profile = [
      { offset: 11.2, y: 5.3 },
      { offset: 11.2, y: 6.2 },
      { offset: 13.0, y: 6.2 },
      { offset: 13.0, y: 7.1 },
      { offset: 14.6, y: 7.1 },
      { offset: 14.6, y: 8.0 },
      { offset: 17.2, y: 8.0 },
      { offset: 17.2, y: 5.3 },
    ];
    const tier2Bowl = createOvalProfileGeometry(tier2Profile, 112);

    // Tier 3: Upper Sky Deck — sweeps 315° excluding the 45° North VIP Pavilion zone
    const vipGapHalf = Math.PI / 8;
    const t3Start = -Math.PI / 2 + vipGapHalf;
    const t3End = -Math.PI / 2 + Math.PI * 2 - vipGapHalf;
    const tier3Profile = [
      { offset: 17.8, y: 9.8 },
      { offset: 17.8, y: 10.8 },
      { offset: 19.6, y: 10.8 },
      { offset: 19.6, y: 11.8 },
      { offset: 22.8, y: 11.8 },
      { offset: 22.8, y: 9.8 },
    ];
    const tier3Bowl = createOvalProfileGeometry(
      tier3Profile,
      96,
      t3Start,
      t3End
    );

    // Outer stadium structural bowl enclosure wall
    const outerWall = createOvalProfileGeometry(
      [
        { offset: 22.8, y: 0 },
        { offset: 22.8, y: 19.2 },
        { offset: 23.8, y: 19.2 },
        { offset: 23.8, y: 0 },
      ],
      112
    );

    // Glowing LED fascia strips along Tier 1 & Tier 2 ledges
    const tier1Fascia = createOvalRingGeometry(3.52, 3.65, 112);
    const tier2Fascia = createOvalRingGeometry(11.12, 11.25, 112);

    return {
      tier1Bowl,
      tier2Bowl,
      tier3Bowl,
      outerWall,
      tier1Fascia,
      tier2Fascia,
    };
  }, []);

  // Precompute radial aisle staircase positions across Tier 1 & Tier 2
  const aisleStairs = useMemo(() => {
    const angles = getAisleAngles();
    const steps: Array<{
      pos: [number, number, number];
      rotY: number;
      isAccent: boolean;
    }> = [];

    for (const angle of angles) {
      // Tier 1 stair steps (4 steps)
      for (let r = 0; r < TIER_CONFIGS.lower.rows; r++) {
        const offset =
          TIER_CONFIGS.lower.startOffset +
          r * TIER_CONFIGS.lower.offsetStep;
        const y =
          TIER_CONFIGS.lower.startY + r * TIER_CONFIGS.lower.yStep + 0.04;
        const { x, z } = getOvalPoint(offset, angle);
        steps.push({
          pos: [x, y, z],
          rotY: Math.atan2(-x, -z),
          isAccent: r === 0,
        });
      }

      // Tier 2 stair steps (3 steps)
      for (let r = 0; r < TIER_CONFIGS.mid.rows; r++) {
        const offset =
          TIER_CONFIGS.mid.startOffset + r * TIER_CONFIGS.mid.offsetStep;
        const y =
          TIER_CONFIGS.mid.startY + r * TIER_CONFIGS.mid.yStep + 0.04;
        const { x, z } = getOvalPoint(offset, angle);
        steps.push({
          pos: [x, y, z],
          rotY: Math.atan2(-x, -z),
          isAccent: r === 0,
        });
      }
    }
    return steps;
  }, []);

  return (
    <group name="StadiumStructure">
      {/* Three Concrete Seating Tiers */}
      <mesh geometry={geometries.tier1Bowl} receiveShadow castShadow>
        <meshStandardMaterial
          color="#1e222d"
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geometries.tier2Bowl} receiveShadow castShadow>
        <meshStandardMaterial
          color="#242936"
          roughness={0.82}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geometries.tier3Bowl} receiveShadow castShadow>
        <meshStandardMaterial
          color="#292f3d"
          roughness={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Outer Bowl Facade */}
      <mesh geometry={geometries.outerWall} receiveShadow>
        <meshStandardMaterial
          color="#12151c"
          roughness={0.7}
          metalness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Perimeter LED Trim Fascias */}
      <mesh geometry={geometries.tier1Fascia} position={[0, 1.38, 0]}>
        <meshStandardMaterial
          color="#f97316"
          emissive="#f97316"
          emissiveIntensity={0.65}
        />
      </mesh>
      <mesh geometry={geometries.tier2Fascia} position={[0, 5.9, 0]}>
        <meshStandardMaterial
          color="#0ea5e9"
          emissive="#0ea5e9"
          emissiveIntensity={0.75}
        />
      </mesh>

      {/* Radial Staircases / Aisles between blocks and stands */}
      {aisleStairs.map((stair, idx) => (
        <mesh
          key={idx}
          position={stair.pos}
          rotation={[0, stair.rotY, 0]}
          receiveShadow
        >
          <boxGeometry args={[0.95, 0.14, 1.35]} />
          <meshStandardMaterial
            color={stair.isAccent ? "#fb923c" : "#374151"}
            roughness={0.75}
          />
        </mesh>
      ))}
    </group>
  );
}
