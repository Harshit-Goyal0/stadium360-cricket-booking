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
  isSeatView?: boolean;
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
  isSeatView = false,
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

    const speed = isSeatView ? 4.8 : 5.5;
    const step = 1 - Math.exp(-speed * Math.min(delta, 0.05));
    camera.position.lerp(desiredPos.current, step);
    controls.target.lerp(desiredTarget.current, step);
    controls.update();

    const posDone = camera.position.distanceTo(desiredPos.current) < 0.05;
    const tgtDone = controls.target.distanceTo(desiredTarget.current) < 0.05;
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
      dampingFactor={0.08}
      enablePan={!isSeatView}
      enableZoom={!isSeatView}
      rotateSpeed={isSeatView ? 0.45 : 0.9}
      minDistance={isSeatView ? 0.05 : minDistance}
      maxDistance={isSeatView ? 0.8 : maxDistance}
      maxPolarAngle={isSeatView ? Math.PI * 0.82 : Math.PI / 2 - 0.03}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
}
