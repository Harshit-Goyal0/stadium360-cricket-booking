import type { Seat, SeatColorGroup, SeatTier } from "@/types/stadium";

/**
 * Core spatial dimensions for Crescent Oval Arena (1 unit ≈ 1 meter).
 * Pitch runs along the Z-axis (North = -Z, South = +Z).
 */
export const FIELD_RX = 32;
export const FIELD_RZ = 38;

export interface StandDefinition {
  id: string;
  name: string;
  shortCode: string;
  centerAngle: number; // Radians in XZ plane (-PI/2 = North)
  blockCodes: [string, string, string];
  isNorthPavilion?: boolean;
}

/**
 * 8 stands distributed evenly (45° each) around the 360° oval.
 */
export const STAND_DEFINITIONS: StandDefinition[] = [
  {
    id: "north-pavilion",
    name: "North Pavilion",
    shortCode: "NP",
    centerAngle: -Math.PI / 2,
    blockCodes: ["N1", "N2", "N3"],
    isNorthPavilion: true,
  },
  {
    id: "northeast-wing",
    name: "Northeast Wing",
    shortCode: "NE",
    centerAngle: -Math.PI / 4,
    blockCodes: ["NE1", "NE2", "NE3"],
  },
  {
    id: "east-strike",
    name: "East Strike Stand",
    shortCode: "ES",
    centerAngle: 0,
    blockCodes: ["E1", "E2", "E3"],
  },
  {
    id: "southeast-corner",
    name: "Southeast Terrace",
    shortCode: "SE",
    centerAngle: Math.PI / 4,
    blockCodes: ["SE1", "SE2", "SE3"],
  },
  {
    id: "south-end",
    name: "South End Stand",
    shortCode: "SE2",
    centerAngle: Math.PI / 2,
    blockCodes: ["S1", "S2", "S3"],
  },
  {
    id: "southwest-corner",
    name: "Southwest Corner",
    shortCode: "SW",
    centerAngle: (3 * Math.PI) / 4,
    blockCodes: ["SW1", "SW2", "SW3"],
  },
  {
    id: "west-boundary",
    name: "West Boundary Deck",
    shortCode: "WB",
    centerAngle: Math.PI,
    blockCodes: ["W1", "W2", "W3"],
  },
  {
    id: "northwest-wing",
    name: "Northwest Wing",
    shortCode: "NW",
    centerAngle: (-3 * Math.PI) / 4,
    blockCodes: ["NW1", "NW2", "NW3"],
  },
];

export interface TierConfig {
  tier: SeatTier;
  label: string;
  rows: number;
  seatsPerRow: number;
  startOffset: number;
  offsetStep: number;
  startY: number;
  yStep: number;
  basePrice: number;
}

export const TIER_CONFIGS: Record<Exclude<SeatTier, "vip">, TierConfig> = {
  lower: {
    tier: "lower",
    label: "Tier 1 • Lower Red Bowl",
    rows: 4,
    seatsPerRow: 4,
    startOffset: 4.5,
    offsetStep: 1.5,
    startY: 1.42,
    yStep: 0.75,
    basePrice: 1850,
  },
  mid: {
    tier: "mid",
    label: "Tier 2 • Electric Blue Club",
    rows: 3,
    seatsPerRow: 4,
    startOffset: 12.2,
    offsetStep: 1.6,
    startY: 6.22,
    yStep: 0.9,
    basePrice: 1250,
  },
  upper: {
    tier: "upper",
    label: "Tier 3 • Upper Sky Deck",
    rows: 2,
    seatsPerRow: 3,
    startOffset: 18.8,
    offsetStep: 1.7,
    startY: 10.82,
    yStep: 1.0,
    basePrice: 850,
  },
};

export const VIP_TIER_CONFIG: TierConfig = {
  tier: "vip",
  label: "VIP Pavilion Terrace",
  rows: 2,
  seatsPerRow: 4,
  startOffset: 18.8,
  offsetStep: 1.6,
  startY: 10.82,
  yStep: 0.95,
  basePrice: 3200,
};

/**
 * Computes an (x, z) point on an oval ring expanded outward from the field edge by `offset`.
 */
export function getOvalPoint(
  offset: number,
  angle: number
): { x: number; z: number } {
  const rx = FIELD_RX + offset;
  const rz = FIELD_RZ + offset;
  return {
    x: rx * Math.cos(angle),
    z: rz * Math.sin(angle),
  };
}

/**
 * Angular spacing constants (radians).
 * Each stand spans 45° (PI/4), leaving aisle gaps between stands and between blocks.
 */
const STAND_SPAN = Math.PI / 4; // 45°
const STAND_AISLE_MARGIN = 0.055; // ~3.15° gap on each side of a stand
const BLOCK_AISLE_GAP = 0.038; // ~2.2° staircase aisle between blocks

/**
 * Generates all selectable stadium seats deterministically using oval geometry.
 * Total seats = 384 (Tier 1) + 288 (Tier 2) + 126 (Tier 3) + 24 (VIP) = 822 seats.
 */
export function generateStadiumSeats(): Seat[] {
  const seats: Seat[] = [];
  let instanceIndex = 0;

  const usableStandSpan = STAND_SPAN - STAND_AISLE_MARGIN * 2;
  const blockSpan = (usableStandSpan - BLOCK_AISLE_GAP * 2) / 3;

  for (let standIdx = 0; standIdx < STAND_DEFINITIONS.length; standIdx++) {
    const stand = STAND_DEFINITIONS[standIdx];
    const standStartAngle = stand.centerAngle - usableStandSpan / 2;

    const tiersForStand: TierConfig[] = stand.isNorthPavilion
      ? [TIER_CONFIGS.lower, TIER_CONFIGS.mid, VIP_TIER_CONFIG]
      : [TIER_CONFIGS.lower, TIER_CONFIGS.mid, TIER_CONFIGS.upper];

    for (let blockIdx = 0; blockIdx < 3; blockIdx++) {
      const blockId = stand.blockCodes[blockIdx];
      const blockStartAngle =
        standStartAngle + blockIdx * (blockSpan + BLOCK_AISLE_GAP);

      for (const tierCfg of tiersForStand) {
        for (let r = 0; r < tierCfg.rows; r++) {
          const offset = tierCfg.startOffset + r * tierCfg.offsetStep;
          const y = tierCfg.startY + r * tierCfg.yStep;

          for (let s = 0; s < tierCfg.seatsPerRow; s++) {
            const seatFraction =
              tierCfg.seatsPerRow === 1
                ? 0.5
                : (s + 0.5) / tierCfg.seatsPerRow;
            const angle = blockStartAngle + seatFraction * blockSpan;
            const { x, z } = getOvalPoint(offset, angle);

            // Face directly toward center pitch (0, 0, 0)
            const rotationY = Math.atan2(-x, -z);

            const colorGroup: SeatColorGroup =
              tierCfg.tier === "lower" || tierCfg.tier === "vip"
                ? "red"
                : tierCfg.tier === "mid"
                  ? "blue"
                  : blockIdx % 2 === 0
                    ? "blue"
                    : "red";

            const rowNum = r + 1;
            const seatNum = s + 1;
            const tierCode =
              tierCfg.tier === "vip"
                ? "VIP"
                : tierCfg.tier === "lower"
                  ? "T1"
                  : tierCfg.tier === "mid"
                    ? "T2"
                    : "T3";

            const id = `${blockId}-${tierCode}-R${rowNum}-S${String(seatNum).padStart(2, "0")}`;

            seats.push({
              id,
              instanceIndex,
              standId: stand.id,
              standName: stand.name,
              blockId,
              tier: tierCfg.tier,
              tierLabel: tierCfg.label,
              row: rowNum,
              seatNumber: seatNum,
              colorGroup,
              price: tierCfg.basePrice,
              position: [
                Number(x.toFixed(3)),
                Number(y.toFixed(3)),
                Number(z.toFixed(3)),
              ],
              rotationY: Number(rotationY.toFixed(4)),
            });

            instanceIndex += 1;
          }
        }
      }
    }
  }

  return seats;
}

export const STADIUM_SEATS: Seat[] = generateStadiumSeats();

/**
 * Pre-computed aisle staircase angles around the oval (between stands and blocks).
 */
export function getAisleAngles(): number[] {
  const angles: number[] = [];
  const usableStandSpan = STAND_SPAN - STAND_AISLE_MARGIN * 2;
  const blockSpan = (usableStandSpan - BLOCK_AISLE_GAP * 2) / 3;

  for (const stand of STAND_DEFINITIONS) {
    // Major stand boundary aisle
    angles.push(stand.centerAngle - STAND_SPAN / 2);

    // Internal block staircase aisles
    const standStartAngle = stand.centerAngle - usableStandSpan / 2;
    angles.push(standStartAngle + blockSpan + BLOCK_AISLE_GAP / 2);
    angles.push(
      standStartAngle + blockSpan * 2 + BLOCK_AISLE_GAP * 1.5
    );
  }
  return angles;
}

export interface CameraPreset {
  id: string;
  label: string;
  description: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const EXPLORE_CAMERA_PRESETS: CameraPreset[] = [
  {
    id: "aerial",
    label: "Aerial Overview",
    description: "Classic broadcast drone angle above Crescent Oval Arena.",
    position: [52, 46, 62],
    target: [0, 2, 0],
  },
  {
    id: "pitchside",
    label: "Pitch & Wickets",
    description: "Close-up of the 22-yard clay strip, creases, and wooden stumps.",
    position: [10, 4.5, 14],
    target: [0, 0.5, -2],
  },
  {
    id: "vip",
    label: "VIP Pavilion",
    description: "North glass hospitality suite and premium lower-bowl sightline.",
    position: [26, 22, -24],
    target: [0, 11, -56],
  },
  {
    id: "floodlights",
    label: "Roof & Floodlights",
    description: "Sweeping view of the cantilevered canopy ring and LED towers.",
    position: [-66, 36, 48],
    target: [0, 12, 0],
  },
  {
    id: "north-bowler",
    label: "Bowler's End",
    description: "Straight down the wicket from the North Pavilion lower bowl.",
    position: [0, 6.5, -46],
    target: [0, 0.5, 6],
  },
];
