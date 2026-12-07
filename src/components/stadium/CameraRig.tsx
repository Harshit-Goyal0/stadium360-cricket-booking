"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

interface CameraRigProps {
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  transitionKey?: number | string;
  minDistance?: number;
  maxDistance?: number;
}

/**
 * Smoothly animates camera transitions to aerial presets, stand views,
 * or exact spectator seat coordinates while preserving full OrbitControls.
 */
export function CameraRig({
  cameraPosition,
  cameraTarget,
  transitionKey = 0,
  minDistance = 8,
  maxDistance = 145,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...cameraPosition));
  const desiredTarget = useRef(new THREE.Vector3(...cameraTarget));
  const isAnimating = useRef(false);
  const hasMounted = useRef(false);

  useEffect(() => {
    desiredPos.current.set(...cameraPosition);
    desiredTarget.current.set(...cameraTarget);

    if (!hasMounted.current) {
      hasMounted.current = true;
      camera.position.set(...cameraPosition);
      if (controlsRef.current) {
        controlsRef.current.target.set(...cameraTarget);
        controlsRef.current.update();
      }
      return;
    }

    isAnimating.current = true;
  }, [cameraPosition, cameraTarget, transitionKey, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isAnimating.current) return;

    const step = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
    camera.position.lerp(desiredPos.current, step);
    controls.target.lerp(desiredTarget.current, step);
    controls.update();

    const posDone = camera.position.distanceTo(desiredPos.current) < 0.08;
    const tgtDone = controls.target.distanceTo(desiredTarget.current) < 0.08;
    if (posDone && tgtDone) {
      camera.position.copy(desiredPos.current);
      controls.target.copy(desiredTarget.current);
      controls.update();
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan
      enableZoom
      minDistance={minDistance}
      maxDistance={maxDistance}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onStart={() => {
        // Hand control straight back to user if they drag/zoom mid-flight
        isAnimating.current = false;
      }}
    />
  );
}
