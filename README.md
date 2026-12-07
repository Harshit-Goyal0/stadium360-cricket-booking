# STADIUM360 — Interactive 3D Cricket Stadium & Smart Seat Booking Platform

> **Interactive 3D sports venue exploration, raycasted seat picking, true spectator sightline preview, and QR digital ticketing — built with Next.js App Router, React Three Fiber, Three.js, and Tailwind CSS.**

---

## Overview

**STADIUM360** is a fictional T20 cricket tournament ticketing platform (*Crescent Premier Cup 2026*) featuring a real-time, interactive 3D cricket stadium built entirely from procedural 3D geometry. Users can orbit the stadium, inspect stands and tiers, click individual seats in 3D space, move the camera directly into their chosen seat to preview the sightline toward the pitch, complete a **demo checkout**, and receive a scannable QR digital ticket stored in `localStorage`.

> **Demo Notice:** All teams, matches, pricing, and checkout flows are fictional and for academic demonstration only. No real payments or external booking APIs are used.

---

## Key Features

- **Interactive 3D Cricket Stadium (Three.js + React Three Fiber)**
  - Oval cricket ground with mowed turf visual contrast, 22-yard central pitch, crease lines, wooden wickets & bails, and boundary rope.
  - 3 tiered seating bowls across 8 named stands & 24 blocks, separated by radial staircases/aisles.
  - ~768–840 individual selectable red & blue seats rendered efficiently in a single `InstancedMesh`.
  - Elevated VIP Pavilion, cantilevered roof ring, and floodlight towers with realistic lighting.
- **Raycasted Seat Selection & Sightline Preview**
  - Hover and click individual seats directly in 3D space (`instanceId` mapping).
  - Filter by Stand, Block, and Tier with smooth camera fly-to animations.
  - **Spectator Seat-View Mode:** Moves the 3D camera to the exact eye-level coordinates of the selected seat looking toward the pitch and wickets.
- **Full 10-Page Ticketing Experience**
  - Homepage, Cricket Matches, Stadium Exploration, 3D Seat Selection, Seat Viewing Experience, Booking Summary, Demo Checkout, Digital Ticket (with QR code), My Tickets, and Admin Dashboard.
- **Smart Persistence & Admin Analytics**
  - Bookings saved in `localStorage` with duplicate-seat booking prevention.
  - Real-time occupancy, stand/tier revenue breakdowns, and booking ledger in `/admin`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js (`16.x`, App Router) + React (`19.x`) |
| Language | TypeScript (`5.x`) |
| Styling | Tailwind CSS (`4.x`) + Lucide React (`1.x`) |
| 3D Engine | Three.js (`0.187.x`), `@react-three/fiber` (`9.x`), `@react-three/drei` (`10.x`) |
| Persistence | Browser `localStorage` (structured booking store) |
| QR Codes | `qrcode` (`1.5.x`) |
| Testing | Vitest (`5.x`) + TypeScript `tsc --noEmit` |

---

## Project Documentation

- [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) — Architecture, folder structure, dependency plan, 3D geometry math, and staged implementation roadmap.
- [`PROGRESS.md`](./PROGRESS.md) — Stage-by-stage build log, verification checks, and current status.

---

## Getting Started (Once Scaffolded)

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run TypeScript check
npx tsc --noEmit

# Run unit tests
npm test

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
