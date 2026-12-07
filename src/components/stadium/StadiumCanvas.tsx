"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  StadiumScene,
  type StadiumSceneProps,
} from "@/components/stadium/StadiumScene";

interface StadiumCanvasProps extends StadiumSceneProps {
  className?: string;
}

export function StadiumCanvas({
  className = "h-full w-full",
  ...sceneProps
}: StadiumCanvasProps) {
  return (
    <div className={`relative overflow-hidden bg-[#050811] ${className}`}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: sceneProps.cameraPosition,
          fov: 46,
          near: 0.3,
          far: 320,
        }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <StadiumScene {...sceneProps} />
        </Suspense>
      </Canvas>
    </div>
  );
}
