"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { getOvalPoint } from "@/lib/stadiumLayout";
import { createOvalProfileGeometry } from "@/lib/ovalGeometry";

/**
 * Cantilevered stadium roof canopy, structural ribs, 6 LED floodlight towers,
 * and realistic night-match stadium lighting.
 */
export function RoofAndFloodlights() {
  const roofCanopy = useMemo(() => {
    const vipHalfAngle = Math.PI / 8;
    const startA = -Math.PI / 2 + vipHalfAngle;
    const endA = -Math.PI / 2 + Math.PI * 2 - vipHalfAngle;

    return createOvalProfileGeometry(
      [
        { offset: 14.5, y: 19.8 },
        { offset: 24.8, y: 19.1 },
        { offset: 24.8, y: 19.55 },
        { offset: 14.5, y: 20.25 },
      ],
      96,
      startA,
      endA
    );
  }, []);

  // 16 perimeter structural steel columns supporting the roof ring
  const roofPillars = useMemo(() => {
    const list: Array<{ pos: [number, number, number]; rotY: number }> = [];
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const { x, z } = getOvalPoint(23.5, angle);
      list.push({
        pos: [x, 10, z],
        rotY: Math.atan2(-x, -z),
      });
    }
    return list;
  }, []);

  // 6 tall floodlight towers arranged symmetrically around the outer ring
  const floodlights = useMemo(() => {
    const angles = [
      -Math.PI / 6,
      Math.PI / 6,
      Math.PI / 2,
      (5 * Math.PI) / 6,
      (-5 * Math.PI) / 6,
      -Math.PI / 2,
    ];
    return angles.map((angle, idx) => {
      const { x, z } = getOvalPoint(27.2, angle);
      return {
        id: idx,
        position: [x, 0, z] as [number, number, number],
        rotationY: Math.atan2(-x, -z),
      };
    });
  }, []);

  return (
    <group name="RoofAndFloodlights">
      {/* Global Night-Match Lighting */}
      <ambientLight intensity={0.42} color="#cbd5e1" />
      <hemisphereLight args={["#38bdf8", "#14532d", 0.55]} />

      {/* Primary Broadcast Key Light with Soft Turf Shadows */}
      <directionalLight
        position={[48, 68, 42]}
        intensity={1.9}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={180}
        shadow-camera-left={-65}
        shadow-camera-right={65}
        shadow-camera-top={65}
        shadow-camera-bottom={-65}
        shadow-bias={-0.0005}
      />

      {/* Cool Electric-Blue Rim Fill Light */}
      <directionalLight
        position={[-55, 40, -45]}
        intensity={0.7}
        color="#38bdf8"
      />

      {/* Cantilevered Roof Ring */}
      <mesh geometry={roofCanopy} castShadow receiveShadow>
        <meshStandardMaterial
          color="#161b26"
          metalness={0.55}
          roughness={0.38}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Structural Roof Columns */}
      {roofPillars.map((pillar, idx) => (
        <mesh
          key={idx}
          position={pillar.pos}
          rotation={[0, pillar.rotY, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.32, 0.45, 19.4, 8]} />
          <meshStandardMaterial
            color="#334155"
            metalness={0.65}
            roughness={0.35}
          />
        </mesh>
      ))}

      {/* 6 Stadium Floodlight Towers */}
      {floodlights.map((tower) => (
        <group
          key={tower.id}
          position={tower.position}
          rotation={[0, tower.rotationY, 0]}
        >
          {/* Tapered steel mast */}
          <mesh position={[0, 17, 0]} castShadow>
            <cylinderGeometry args={[0.45, 0.85, 34, 10]} />
            <meshStandardMaterial
              color="#475569"
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>

          {/* Tilted LED Floodlight Head Frame */}
          <group position={[0, 34, 0.6]} rotation={[0.45, 0, 0]}>
            <mesh>
              <boxGeometry args={[5.8, 3.2, 0.6]} />
              <meshStandardMaterial
                color="#0f172a"
                metalness={0.6}
                roughness={0.4}
              />
            </mesh>

            {/* Glowing LED Emitter Array */}
            <mesh position={[0, 0, 0.34]}>
              <planeGeometry args={[5.2, 2.6]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#f8fafc"
                emissiveIntensity={2.6}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
