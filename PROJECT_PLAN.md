# STADIUM360 — Architecture & Implementation Plan

This document is the blueprint for **STADIUM360**, designed so a beginner developer can follow every file, stage, and architectural decision clearly while hitting a working, tested demo well within the 48-hour window.

---

## 1. Repository & Branching Strategy

- **Existing repository state:** Empty Git repository currently on branch `feature/stadium360`.
- **Branching plan:**
  - Preserve `main` as a clean baseline branch (initialized at the initial docs/scaffold commit).
  - Perform all feature development incrementally on `feature/stadium360` with clean, stage-by-stage commits.
- **No secrets / no real payments:** All data is local/client-side (`localStorage`), checkout is explicitly labeled **Demo Checkout**, and no API keys or secrets are stored.

---

## 2. Technology & Dependency List (Verified Compatible Versions)

All versions below are verified compatible with **React 19.3+** and **Node.js v26**:

### Production Dependencies
| Package | Target Version | Purpose |
| :--- | :--- | :--- |
| `next` | `^16.5.0` | App Router framework, routing, SSR/client rendering |
| `react` | `^19.3.1` | UI component library |
| `react-dom` | `^19.3.1` | DOM renderer for React |
| `three` | `^0.187.0` | Core WebGL 3D engine (geometry, materials, lighting, math) |
| `@react-three/fiber` | `^9.8.2` | React renderer for Three.js (compatible with React 19) |
| `@react-three/drei` | `^10.7.9` | Helpers (`OrbitControls`, `PerspectiveCamera`, `Environment`, etc.) |
| `lucide-react` | `^1.88.0` | Crisp sports/UI icons |
| `qrcode` | `^1.5.4` | Generates scannable QR code data URLs/SVGs for digital tickets |

### Development Dependencies
| Package | Target Version | Purpose |
| :--- | :--- | :--- |
| `typescript` | `^5.x` | Static type safety |
| `@types/node` | `^22.x` | Node.js TypeScript definitions |
| `@types/react` | `^19.x` | React 19 TypeScript definitions |
| `@types/react-dom` | `^19.x` | React DOM TypeScript definitions |
| `@types/three` | `^0.187.0` | Three.js TypeScript definitions |
| `@types/qrcode` | `^1.5.6` | QRCode TypeScript definitions |
| `tailwindcss` | `^4.3.5` | Utility-first dark sports UI styling |
| `@tailwindcss/postcss` | `^4.3.5` | Tailwind v4 PostCSS integration |
| `vitest` | `^5.1.2` | Fast unit tests for seat math, pricing, and booking logic |

---

## 3. System Architecture

```
+-------------------------------------------------------------------+
|                        Next.js App Router                         |
|  10 Pages: /, /matches, /explore, /seats, /seat-view,             |
|  /booking-summary, /checkout, /ticket/[id], /my-tickets, /admin   |
+---------------------------------+---------------------------------+
                                  |
          +-----------------------+-----------------------+
          v                                               v
+-----------------------------+         +-----------------------------+
|     3D Stadium Engine       |         |   State & Data Layer        |
|  (React Three Fiber + 3js)  |         |  (TypeScript + LocalStorage)|
|                             |         |                             |
| - StadiumGround & Pitch     |         | - matches.ts (fictional T20)|
| - TieredStands & Aisles     |         | - stadiumLayout.ts (geometry|
| - SeatInstances (768 seats) |<------->|   generator -> 768 seats)   |
|   via InstancedMesh         |         | - bookingStore.ts           |
| - VIPPavilion & Roof        |         |   * Cart / Selected seats   |
| - Floodlights & Lighting    |         |   * Duplicate booking guard |
| - CameraRig (Orbit +        |         |   * Ticket QR payload       |
|   FlyTo + SeatEyeView)      |         |   * Admin stats aggregator  |
+-----------------------------+         +-----------------------------+
```

### How the 3D Seat Math & Camera Sightline Work (Beginner-Friendly Summary)
1. **Deterministic Seat Generator (`src/lib/stadiumLayout.ts`):**
   - Instead of hand-coding 750+ seat positions, a pure math function places seats along concentric **oval rings** around the central pitch `(0, 0, 0)`.
   - The stadium has **8 Stands** (e.g., North Pavilion, South End, East Strike, West Boundary, etc.), each divided into **3 Blocks** (24 blocks total), across **3 Tiers** (Lower Red Bowl, Mid Blue Club, Upper Blue/Red Deck).
   - Every seat gets a unique ID (e.g., `N1-T1-R2-S05`), exact 3D coordinates `(x, y, z)`, facing angle toward `(0, 0, 0)`, tier price, and base color (`red` or `blue`).
   - Total seats: ~**768 selectable seats** (comfortably inside the 600–900 requirement).
2. **Single `InstancedMesh` Rendering (`src/components/stadium/SeatInstances.tsx`):**
   - Drawing 768 separate React meshes is slow; `InstancedMesh` draws all 768 seats in **1 GPU draw call**.
   - Three.js automatically tells us `event.instanceId` on hover/click, which maps straight back to `seats[instanceId]`.
   - Seat colors update dynamically via `instanceColor`:
     - **Red / Electric Blue** = Available (matching tier styling)
     - **Emerald Green** = Currently Selected by User
     - **Amber / Gold** = Hovered
     - **Muted Slate** = Already Booked for this Match
3. **True Spectator Seat-View (`CameraRig.tsx`):**
   - When the user clicks **"View From Seat"** (or visits `/seat-view`), the camera smoothly interpolates (`lerp`) to `[seat.x, seat.y + 1.15, seat.z]` (eye level above the seat) and aims `OrbitControls` target at `[0, 0.4, 0]` (the central cricket pitch and wickets).

---

## 4. Planned Folder Structure

```text
stadium360-cricket-booking/
├── README.md
├── PROJECT_PLAN.md
├── PROGRESS.md
├── package.json
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
├── vitest.config.ts
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Global dark theme, navbar, footer
│   │   ├── globals.css                 # Tailwind v4 theme tokens (charcoal, orange, electric blue)
│   │   ├── page.tsx                    # 1. Homepage
│   │   ├── matches/
│   │   │   ├── page.tsx                # 2. Cricket Matches listing
│   │   │   └── [matchId]/
│   │   │       └── seats/
│   │   │           └── page.tsx        # 4. Match-specific 3D Seat Selection
│   │   ├── explore/
│   │   │   └── page.tsx                # 3. Stadium Exploration (3D tour & presets)
│   │   ├── seats/
│   │   │   └── page.tsx                # 4b. Direct 3D Seat Selection (match switcher)
│   │   ├── seat-view/
│   │   │   └── page.tsx                # 5. Selected Seat Viewing Experience
│   │   ├── booking-summary/
│   │   │   └── page.tsx                # 6. Booking Summary
│   │   ├── checkout/
│   │   │   └── page.tsx                # 7. Demo Checkout (clearly marked Demo)
│   │   ├── ticket/
│   │   │   └── [bookingId]/
│   │   │       └── page.tsx            # 8. Digital Ticket with QR Code
│   │   ├── my-tickets/
│   │   │   └── page.tsx                # 9. My Tickets (saved in LocalStorage)
│   │   └── admin/
│   │       └── page.tsx                # 10. Admin Dashboard (stats & ledger)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx              # Responsive dark nav with active cart badge
│   │   │   └── Footer.tsx
│   │   ├── stadium/
│   │   │   ├── StadiumCanvas.tsx       # R3F <Canvas> wrapper + WebGL fallback/loading
│   │   │   ├── StadiumScene.tsx        # Combines ground, stands, seats, pavilion, roof, lights
│   │   │   ├── CricketField.tsx        # Oval turf, mowed rings, boundary rope, pitch & wickets
│   │   │   ├── StadiumStructure.tsx    # 3 concrete tiers, aisles, radial staircases
│   │   │   ├── SeatInstances.tsx       # 768 InstancedMesh seats + raycasting click/hover
│   │   │   ├── VIPPavilion.tsx         # Glass & charcoal VIP hospitality pavilion
│   │   │   ├── RoofAndFloodlights.tsx  # Canopy roof ring + 6 floodlight towers + lighting
│   │   │   └── CameraRig.tsx           # OrbitControls + smooth fly-to stand & seat-eye view
│   │   ├── booking/
│   │   │   ├── StandFilterPanel.tsx    # Stand / Block / Tier selector & legend
│   │   │   ├── SeatInspectorBar.tsx    # Selected seats list, total price, "View From Seat" CTA
│   │   │   └── QRCodeTicket.tsx        # Renders QR ticket pass & print/download controls
│   │   └── ui/
│   │       └── Badge.tsx / MatchCard.tsx
│   ├── data/
│   │   └── matches.ts                  # Fictional Crescent Premier Cup matches & stands metadata
│   ├── lib/
│   │   ├── stadiumLayout.ts            # Deterministic oval seat & stand coordinate generator
│   │   ├── pricing.ts                  # Seat pricing, convenience fee, total calculator
│   │   ├── bookingStore.ts             # LocalStorage CRUD, duplicate-seat guard, admin stats
│   │   └── qrPayload.ts                # Ticket verification payload builder
│   └── types/
│       └── stadium.ts                  # Shared TypeScript interfaces (Match, Seat, Booking, Stand)
└── tests/
    ├── stadiumLayout.test.ts           # Verifies 600-900 seats, unique IDs, valid coordinates
    ├── pricing.test.ts                 # Verifies price & fee calculations
    └── bookingStore.test.ts            # Verifies persistence & duplicate booking prevention
```

---

## 5. Development Plan & Implementation Sequence (Staged for < 48 Hours)

We will build and verify incrementally in **7 clear stages**:

### Stage 1: Foundation, Tooling & Design System
- Initialize `package.json`, Next.js App Router, TypeScript, Tailwind CSS v4, Vitest, and `.gitignore`.
- Set up dark sports theme (`#09090b` obsidian/charcoal, `#f97316` stadium orange, `#38bdf8`/`#0ea5e9` electric blue).
- Create shared types (`src/types/stadium.ts`), fictional match catalog (`src/data/matches.ts`), and responsive `Navbar` + `Footer`.
- **Gate:** `tsc --noEmit` and `npm run build` pass.

### Stage 2: Seat Math, Pricing & LocalStorage Booking Engine + Tests
- Build `src/lib/stadiumLayout.ts` generating ~768 seats across 8 stands, 24 blocks, 3 tiers with real oval coordinates, row/aisle gaps, and red/blue color assignments.
- Build `src/lib/pricing.ts`, `src/lib/qrPayload.ts`, and `src/lib/bookingStore.ts` (including duplicate booking prevention and seed/demo booking helper).
- Write Vitest unit tests covering seat count (`600 <= count <= 900`), no coordinate/ID collisions, pricing totals, and duplicate booking rejection.
- **Gate:** `npm test` and `tsc --noEmit` pass 100%.

### Stage 3: The 3D Cricket Stadium Scene
- Build `CricketField.tsx` (oval outfield, mowed grass rings, boundary rope, 22-yard pitch, creases, stumps & bails).
- Build `StadiumStructure.tsx` (3 tiered bowls, concrete concourses, staircases/aisles).
- Build `VIPPavilion.tsx` and `RoofAndFloodlights.tsx` (VIP glass box, cantilevered roof, 6 floodlight towers, shadows & hemisphere/directional lighting).
- Build `SeatInstances.tsx` (`InstancedMesh` rendering all ~768 red & blue seats).
- Build `CameraRig.tsx` (`OrbitControls` rotate/pan/zoom + smooth preset animations).
- **Gate:** Dedicated `/explore` page renders full interactive 3D stadium smoothly with zero console/TypeScript errors.

### Stage 4: Interactive 3D Seat Selection & Exact Seat-View Camera
- Wire 3D raycasting (`onPointerMove` + `onClick`) in `SeatInstances.tsx` with hover tooltip, stand/block filtering (`StandFilterPanel`), live seat availability from `bookingStore`, and price tally (`SeatInspectorBar`).
- Build `/seats` and `/matches/[matchId]/seats`.
- Build **Selected Seat Viewing Experience** both as an instant mode inside seat selection AND as `/seat-view` — smoothly moving the camera to `[seat.x, seat.y + 1.15, seat.z]` looking directly at the cricket pitch and wickets.
- **Gate:** User can select/deselect individual 3D seats, see live prices, and fly into any seat's exact perspective.

### Stage 5: Homepage, Matches, Booking Summary & Demo Checkout
- Build Homepage (`/`) with interactive stadium teaser, league branding, and featured matches.
- Build Cricket Matches (`/matches`) with match filters and live seat availability counts.
- Build Booking Summary (`/booking-summary`) and Demo Checkout (`/checkout`) with clear **DEMO ONLY** badge, attendee validation, duplicate-booking re-check, and redirect to digital ticket.
- **Gate:** End-to-end flow from homepage -> match -> 3D seat -> summary -> demo checkout works and persists to `localStorage`.

### Stage 6: Digital QR Ticket, My Tickets & Admin Dashboard
- Build Digital Ticket (`/ticket/[bookingId]`) using `qrcode` to render scannable QR code + gate/stand/block/row/seat pass + print/download button.
- Build My Tickets (`/my-tickets`) listing all saved bookings with cancel/release-seats support and jump-to-3D-seat-view.
- Build Admin Dashboard (`/admin`) showing total revenue, tickets sold, stadium occupancy %, stand/tier breakdown, recent bookings table, and demo reset controls.
- **Gate:** QR code renders, duplicate bookings are blocked, and `/admin` updates dynamically after every booking/cancellation.

### Stage 7: Polish, Full Verification & Deployment Readiness
- Run full `npx tsc --noEmit`, `npm test`, and `npm run build`.
- Perform responsive & runtime smoke verification in headless/browser check across all 10 routes.
- Update `README.md` and `PROGRESS.md` with final verification results.
