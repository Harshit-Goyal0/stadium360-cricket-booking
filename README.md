# STADIUM360 — Interactive 3D Cricket Stadium & Smart Seat Booking Platform

> **Interactive 3D sports venue exploration, raycasted seat picking across 822 InstancedMesh seats, true spectator pitch sightline preview, QR digital ticketing, and demonstration analytics — built with Next.js App Router, React Three Fiber, Three.js, and Tailwind CSS.**

---

## Quick Start & Installation

### Prerequisites
- **Node.js** `>= 20` (tested on `v26.14.0`)
- **npm** `>= 10` (tested on `11.21.3`)
- A modern WebGL-capable browser (Chrome, Edge, Safari, or Firefox)

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/Harshit-Goyal0/stadium360-cricket-booking.git
cd stadium360-cricket-booking

# 2. Checkout the active development branch
git checkout feature/stadium360

# 3. Install dependencies
npm install

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Commands

```bash
# TypeScript static typecheck
npx tsc --noEmit

# Automated unit & workflow test suite (Vitest)
npm test

# Production build
npm run build

# Start production server locally
npm run start
```

---

## System Architecture

```text
+----------------------------------------------------------------------+
|                      Next.js 16 App Router (SSR + Client)            |
|  Routes: /  /matches  /explore  /seats  /matches/[matchId]/seats     |
|          /seat-view  /booking-summary  /checkout  /ticket/[id]       |
|          /my-tickets  /admin                                         |
+----------------------------------+-----------------------------------+
                                   |
         +-------------------------+-------------------------+
         v                                                   v
+----------------------------------+   +-------------------------------+
|   3D Stadium Engine (R3F + 3js)  |   |   Domain, Pricing & Storage   |
|                                  |   |                               |
| - CricketField.tsx (oval turf,   |   | - stadiumLayout.ts (822 seats |
|   boundary rope, pitch, wickets) |   |   across 8 stands, 24 blocks) |
| - StadiumStructure.tsx (3 tiers, |   | - pricing.ts (subtotal + 6%   |
|   radial aisles & staircases)    |   |   demo fee + total)           |
| - VIPPavilion.tsx &              |   | - bookingStore.ts             |
|   RoofAndFloodlights.tsx         |   |   (LocalStorage + dup guard)  |
| - SeatInstances.tsx (1 single    |   | - qrPayload.ts (QR JSON)      |
|   InstancedMesh + raycasting)    |   | - adminAnalytics.ts &         |
| - CameraRig.tsx (Orbit + Seat    |   |   adminConfigStore.ts         |
|   eye-level pitch sightline)     |   +-------------------------------+
+----------------------------------+
```

---

## Completed Features & Routes

| Route | Purpose | Key Capabilities |
| :--- | :--- | :--- |
| `/` | Homepage | Dark sports theme, tournament showcase (*Crescent Premier Cup 2026*), 3D exploration entry, upcoming match cards |
| `/matches` | Cricket Matches | Searchable match schedule, live per-match open seat counts (out of 822), starting prices |
| `/explore` | Stadium Exploration | Real procedural 3D oval stadium, `OrbitControls`, 5 camera presets, live seat coordinate hover HUD |
| `/seats` & `/matches/[matchId]/seats` | 3D Seat Selection | `InstancedMesh` raycasting (`instanceId`), stand/block/tier filtering, availability states, live price tally, automatic camera flight into selected seat |
| `/seat-view` | Seat Sightline View | Camera positioned at exact seat eye-level `(x, y + 1.08, z)` facing the central pitch `(0, 0.45, 0)` + Return to Aerial View |
| `/booking-summary` | Booking Summary | Ticket category & seat summary, live conflict check, subtotal + 6% demo fee calculation |
| `/checkout` | Demo Checkout | Clearly labeled **DEMO ONLY**, no real card inputs, duplicate-seat guard, `localStorage` persistence |
| `/ticket/[bookingId]` | Digital Ticket | Scannable QR code (`qrcode`), booking ID, stand/block/row/seat details, print/PDF support |
| `/my-tickets` | My Tickets | Saved `localStorage` passes, search, 3D seat view jump, booking cancellation (releases seats) |
| `/admin` | Admin Dashboard | Demonstration analytics: total/available/booked seats, demo revenue, category occupancy, editable tier prices, booking ledger |

---

## Deployment (Vercel Ready)

A [`vercel.json`](./vercel.json) configuration is included at the repository root (`framework: "nextjs"`, `npm ci`, `npm run build`, and standard security headers).

1. Push `feature/stadium360` (or merge into `main`) on GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default Next.js build settings — no environment variables or paid API keys are required.
4. Click **Deploy**.

---

## Known Limitations (Academic Demo Scope)

1. **Client-Side Persistence Only (`localStorage`):** Bookings, draft selections, and tier price overrides are stored locally in the user's browser. Clearing browser storage or switching browsers/devices will not share bookings across users.
2. **No Backend Database or Authentication:** The `/admin` dashboard is a demonstration analytics and sandbox pricing panel without login or server-side authorization.
3. **Simulated Checkout Only:** Payment options are simulated (`DEMO ONLY`); no real payment gateway or card processing is integrated.
4. **Seeded Baseline Occupancy:** Each match deterministically pre-marks ~14% of seats as booked so 3D availability looks realistic on first load.
5. **WebGL Requirement & Manual Visual Inspection:** Requires a WebGL-enabled browser for 3D rendering. Automated headless Chrome DevTools verification could not attach in this environment (`DevToolsActivePort` unavailable), so final visual inspection of WebGL frames should be done manually in Chrome at `http://localhost:3000/explore`.
6. **Linting:** `eslint` is not installed in `devDependencies`; code quality and static checks are enforced via `npx tsc --noEmit` and `vitest run`.
