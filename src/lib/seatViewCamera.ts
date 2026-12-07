import type { Seat } from "@/types/stadium";
import { getOvalPoint, STAND_DEFINITIONS } from "@/lib/stadiumLayout";

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export const AERIAL_OVERVIEW_POSE: CameraPose = {
  position: [52, 46, 62],
  target: [0, 2, 0],
};

/**
 * Computes the true spectator eye-level camera pose from a selected seat's
 * 3D coordinates, naturally oriented toward the central 22-yard cricket pitch.
 */
export function getSeatSpectatorCamera(seat: Seat): CameraPose {
  const [sx, sy, sz] = seat.position;
  const horizDist = Math.hypot(sx, sz) || 1;
  const inwardX = -sx / horizDist;
  const inwardZ = -sz / horizDist;

  // Seated eye height above the tier step + slight forward nudge to clear backrest
  const eyeX = sx + inwardX * 0.28;
  const eyeY = sy + 1.08;
  const eyeZ = sz + inwardZ * 0.28;

  // Point naturally at the center of the cricket pitch (0, 0.45, 0)
  const vx = 0 - eyeX;
  const vy = 0.45 - eyeY;
  const vz = 0 - eyeZ;
  const len = Math.hypot(vx, vy, vz) || 1;

  // Place OrbitControls target 0.22 units ahead along the sightline
  // so dragging rotates the viewer's head naturally in-place from the seat.
  const target: [number, number, number] = [
    Number((eyeX + (vx / len) * 0.22).toFixed(3)),
    Number((eyeY + (vy / len) * 0.22).toFixed(3)),
    Number((eyeZ + (vz / len) * 0.22).toFixed(3)),
  ];

  return {
    position: [
      Number(eyeX.toFixed(3)),
      Number(eyeY.toFixed(3)),
      Number(eyeZ.toFixed(3)),
    ],
    target,
  };
}

/**
 * Computes an elevated camera pose framing a specific stand cleanly.
 */
export function getStandCameraPose(standId: string): CameraPose {
  const stand = STAND_DEFINITIONS.find((s) => s.id === standId);
  if (!stand) return AERIAL_OVERVIEW_POSE;

  // Position camera across the pitch facing the chosen stand
  const oppositeAngle = stand.centerAngle + Math.PI;
  const camPt = getOvalPoint(-8, oppositeAngle);
  const targetPt = getOvalPoint(13, stand.centerAngle);

  return {
    position: [Number(camPt.x.toFixed(2)), 26, Number(camPt.z.toFixed(2))],
    target: [Number(targetPt.x.toFixed(2)), 6, Number(targetPt.z.toFixed(2))],
  };
}
