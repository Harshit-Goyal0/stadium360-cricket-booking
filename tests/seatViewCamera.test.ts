import { describe, expect, it } from "vitest";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import { getSeatSpectatorCamera } from "@/lib/seatViewCamera";

describe("seatViewCamera spectator positioning", () => {
  it("positions camera near the seat's 3D coordinates and points toward the central pitch", () => {
    const sampleSeat = STADIUM_SEATS[10];
    const pose = getSeatSpectatorCamera(sampleSeat);

    const [sx, sy, sz] = sampleSeat.position;
    const [cx, cy, cz] = pose.position;

    // Eye height is ~1.08m above the seat step
    expect(cy).toBeCloseTo(sy + 1.08, 2);

    // Horizontal offset from seat is small (0.28m inward)
    const horizDelta = Math.hypot(cx - sx, cz - sz);
    expect(horizDelta).toBeCloseTo(0.28, 2);

    // Look-at direction points toward the central pitch (0, 0.45, 0)
    const [tx, ty, tz] = pose.target;
    const lookDirX = tx - cx;
    const lookDirY = ty - cy;
    const lookDirZ = tz - cz;

    const toPitchX = 0 - cx;
    const toPitchY = 0.45 - cy;
    const toPitchZ = 0 - cz;

    // Dot product of normalized vectors should be ~1.0
    const lookLen = Math.hypot(lookDirX, lookDirY, lookDirZ);
    const pitchLen = Math.hypot(toPitchX, toPitchY, toPitchZ);
    const cosAngle =
      (lookDirX * toPitchX + lookDirY * toPitchY + lookDirZ * toPitchZ) /
      (lookLen * pitchLen);

    expect(cosAngle).toBeGreaterThan(0.999);
  });
});
