import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  createOvalDiscGeometry,
  createOvalProfileGeometry,
  createOvalRingGeometry,
} from "@/lib/ovalGeometry";

function assertValidGeometry(geo: THREE.BufferGeometry) {
  const pos = geo.getAttribute("position");
  const norm = geo.getAttribute("normal");
  const idx = geo.getIndex();

  expect(pos).toBeDefined();
  expect(norm).toBeDefined();
  expect(idx).not.toBeNull();
  expect(pos.count).toBeGreaterThan(0);
  expect(idx!.count).toBeGreaterThan(0);

  for (let i = 0; i < pos.array.length; i++) {
    expect(Number.isFinite(pos.array[i])).toBe(true);
  }
  for (let i = 0; i < norm.array.length; i++) {
    expect(Number.isFinite(norm.array[i])).toBe(true);
  }
}

describe("ovalGeometry procedural builders", () => {
  it("builds valid oval disc, ring, and stepped bowl profile geometries", () => {
    const disc = createOvalDiscGeometry(32, 38, 64);
    assertValidGeometry(disc);

    const ring = createOvalRingGeometry(0, 4, 64);
    assertValidGeometry(ring);

    const bowl = createOvalProfileGeometry(
      [
        { offset: 3.6, y: 0 },
        { offset: 3.6, y: 1.4 },
        { offset: 5.2, y: 1.4 },
      ],
      64
    );
    assertValidGeometry(bowl);

    disc.dispose();
    ring.dispose();
    bowl.dispose();
  });

  it("merges molded L-shaped seat cushion and backrest cleanly", () => {
    const cushion = new THREE.BoxGeometry(0.68, 0.14, 0.52);
    cushion.translate(0, 0.18, 0.04);

    const backrest = new THREE.BoxGeometry(0.68, 0.56, 0.12);
    backrest.rotateX(-0.14);
    backrest.translate(0, 0.48, -0.2);

    const merged = mergeGeometries([cushion, backrest], false);
    expect(merged).not.toBeNull();
    assertValidGeometry(merged!);

    cushion.dispose();
    backrest.dispose();
    merged!.dispose();
  });
});
