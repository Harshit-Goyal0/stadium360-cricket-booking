"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { createOvalProfileGeometry } from "@/lib/ovalGeometry";

/**
 * Elevated North End VIP Hospitality Pavilion overlooking the 22-yard pitch.
 */
export function VIPPavilion() {
  const geometries = useMemo(() => {
    const vipHalfAngle = Math.PI / 8; // Matches the 45° North Stand sector
    const startA = -Math.PI / 2 - vipHalfAngle;
    const endA = -Math.PI / 2 + vipHalfAngle;

    // VIP Terrace deck holding the 24 VIP seats
    const vipDeck = createOvalProfileGeometry(
      [
        { offset: 17.8, y: 9.8 },
        { offset: 17.8, y: 10.8 },
        { offset: 19.6, y: 10.8 },
        { offset: 19.6, y: 11.75 },
        { offset: 25.4, y: 11.75 },
        { offset: 25.4, y: 9.8 },
      ],
      32,
      startA,
      endA
    );

    // Curved glass hospitality facade behind the VIP terrace
    const glassCurtain = createOvalProfileGeometry(
      [
        { offset: 22.0, y: 11.75 },
        { offset: 22.0, y: 18.8 },
      ],
      32,
      startA + 0.04,
      endA - 0.04
    );

    // Sleek cantilevered VIP pavilion roof
    const vipRoof = createOvalProfileGeometry(
      [
        { offset: 19.5, y: 19.4 },
        { offset: 26.2, y: 19.0 },
        { offset: 26.2, y: 19.8 },
        { offset: 19.5, y: 20.1 },
      ],
      32,
      startA - 0.02,
      endA + 0.02
    );

    return { vipDeck, glassCurtain, vipRoof };
  }, []);

  return (
    <group name="VIPPavilion">
      {/* Concrete & Charcoal VIP Deck */}
      <mesh geometry={geometries.vipDeck} castShadow receiveShadow>
        <meshStandardMaterial
          color="#1f2430"
          roughness={0.7}
          metalness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Reflective Tinted Glass Hospitality Lounge */}
      <mesh geometry={geometries.glassCurtain}>
        <meshPhysicalMaterial
          color="#0ea5e9"
          metalness={0.6}
          roughness={0.12}
          transparent
          opacity={0.48}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* VIP Canopy Roof */}
      <mesh geometry={geometries.vipRoof} castShadow>
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.5}
          roughness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Warm VIP Interior Architectural Lights */}
      <pointLight
        position={[0, 15.5, -60]}
        color="#fb923c"
        intensity={40}
        distance={26}
      />

      {/* Glowing VIP Fascia Sign Bar */}
      <mesh position={[0, 19.2, -57.6]}>
        <boxGeometry args={[14, 0.55, 0.3]} />
        <meshStandardMaterial
          color="#f97316"
          emissive="#f97316"
          emissiveIntensity={1.2}
        />
      </mesh>
    </group>
  );
}
