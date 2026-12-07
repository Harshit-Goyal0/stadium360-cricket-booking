import { describe, expect, it } from "vitest";
import {
  FIELD_RX,
  FIELD_RZ,
  STADIUM_SEATS,
  STAND_DEFINITIONS,
} from "@/lib/stadiumLayout";

describe("stadiumLayout procedural generator", () => {
  it("generates between 600 and 900 selectable seats", () => {
    expect(STADIUM_SEATS.length).toBeGreaterThanOrEqual(600);
    expect(STADIUM_SEATS.length).toBeLessThanOrEqual(900);
    expect(STADIUM_SEATS.length).toBe(822);
  });

  it("assigns unique IDs and contiguous instance indices", () => {
    const idSet = new Set(STADIUM_SEATS.map((s) => s.id));
    expect(idSet.size).toBe(STADIUM_SEATS.length);

    STADIUM_SEATS.forEach((seat, idx) => {
      expect(seat.instanceIndex).toBe(idx);
    });
  });

  it("places every seat outside the cricket field and above ground", () => {
    for (const seat of STADIUM_SEATS) {
      const [x, y, z] = seat.position;
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
      expect(Number.isFinite(z)).toBe(true);
      expect(y).toBeGreaterThan(1.0);

      // Normalized oval distance must be strictly > 1 (outside field)
      const ovalDist = (x / FIELD_RX) ** 2 + (z / FIELD_RZ) ** 2;
      expect(ovalDist).toBeGreaterThan(1.1);
    }
  });

  it("includes both red and blue seats across all 8 stands and 3+ tiers", () => {
    const standIds = new Set(STADIUM_SEATS.map((s) => s.standId));
    const colors = new Set(STADIUM_SEATS.map((s) => s.colorGroup));
    const tiers = new Set(STADIUM_SEATS.map((s) => s.tier));

    expect(standIds.size).toBe(STAND_DEFINITIONS.length);
    expect(colors.has("red")).toBe(true);
    expect(colors.has("blue")).toBe(true);
    expect(tiers.has("lower")).toBe(true);
    expect(tiers.has("mid")).toBe(true);
    expect(tiers.has("upper")).toBe(true);
    expect(tiers.has("vip")).toBe(true);
  });
});
