import * as THREE from "three";
import { FIELD_RX, FIELD_RZ } from "@/lib/stadiumLayout";

/**
 * Creates a flat elliptical ring BufferGeometry in the XZ plane (y = 0)
 * between `innerOffset` and `outerOffset` from the field edge.
 */
export function createOvalRingGeometry(
  innerOffset: number,
  outerOffset: number,
  segments = 96,
  startAngle = 0,
  endAngle = Math.PI * 2
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const innerRx = FIELD_RX + innerOffset;
  const innerRz = FIELD_RZ + innerOffset;
  const outerRx = FIELD_RX + outerOffset;
  const outerRz = FIELD_RZ + outerOffset;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = startAngle + t * (endAngle - startAngle);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Inner vertex
    positions.push(innerRx * cos, 0, innerRz * sin);
    uvs.push(t, 0);

    // Outer vertex
    positions.push(outerRx * cos, 0, outerRz * sin);
    uvs.push(t, 1);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b);
    indices.push(b, c, d);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export interface BowlProfilePoint {
  offset: number;
  y: number;
}

/**
 * Extrudes a 2D cross-section profile `[{ offset, y }, ...]` around an oval arc.
 * Used to create stepped concrete seating tiers, outer facade walls, and roof rings.
 */
export function createOvalProfileGeometry(
  profile: BowlProfilePoint[],
  segments = 96,
  startAngle = 0,
  endAngle = Math.PI * 2
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const pLen = profile.length;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = startAngle + t * (endAngle - startAngle);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    for (let j = 0; j < pLen; j++) {
      const pt = profile[j];
      const rx = FIELD_RX + pt.offset;
      const rz = FIELD_RZ + pt.offset;
      positions.push(rx * cos, pt.y, rz * sin);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < pLen - 1; j++) {
      const a = i * pLen + j;
      const b = a + 1;
      const c = (i + 1) * pLen + j;
      const d = c + 1;

      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Generates an oval filled disc in the XZ plane for the green cricket outfield.
 */
export function createOvalDiscGeometry(
  rx: number,
  rz: number,
  segments = 96
): THREE.BufferGeometry {
  const positions: number[] = [0, 0, 0];
  const uvs: number[] = [0.5, 0.5];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    positions.push(rx * cos, 0, rz * sin);
    uvs.push(0.5 + 0.5 * cos, 0.5 + 0.5 * sin);
  }

  for (let i = 1; i <= segments; i++) {
    indices.push(0, i + 1, i);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
