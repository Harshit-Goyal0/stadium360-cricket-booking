"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Armchair,
  BarChart3,
  CheckCircle2,
  IndianRupee,
  Layers,
  PlusCircle,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Ticket,
  Trash2,
  Users,
} from "lucide-react";
import type { BookingRecord, SeatTier } from "@/types/stadium";
import { UPCOMING_MATCHES } from "@/data/matches";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import {
  createDemoBooking,
  deleteDemoBooking,
  getBookedSeatIdsForMatch,
  getSavedBookings,
  resetAllDemoBookings,
} from "@/lib/bookingStore";
import {
  DEFAULT_TIER_PRICES,
  getTierPrices,
  resetTierPrices,
  saveTierPrices,
  type TierPriceMap,
} from "@/lib/adminConfigStore";
import { computeAdminDashboardStats } from "@/lib/adminAnalytics";
import { formatINR } from "@/lib/pricing";
import { Badge } from "@/components/ui/Badge";

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [matchScope, setMatchScope] = useState<string>("all");
  const [tierPrices, setTierPrices] = useState<TierPriceMap>(
    DEFAULT_TIER_PRICES
  );
  const [draftPrices, setDraftPrices] = useState<TierPriceMap>(
    DEFAULT_TIER_PRICES
  );
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const refreshFromStorage = () => {
    setBookings(getSavedBookings());
    const storedPrices = getTierPrices();
    setTierPrices(storedPrices);
    setDraftPrices(storedPrices);
  };

  useEffect(() => {
    refreshFromStorage();
    setLoaded(true);
  }, []);

  const stats = useMemo(
    () => computeAdminDashboardStats(bookings, matchScope, tierPrices),
    [bookings, matchScope, tierPrices]
  );

  const flashBanner = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => {
      setStatusBanner((cur) => (cur === msg ? null : cur));
    }, 3500);
  };

  const handleSaveTierPrices = () => {
    const sanitized: TierPriceMap = {
      vip: Math.max(100, Number(draftPrices.vip) || DEFAULT_TIER_PRICES.vip),
      lower: Math.max(
        100,
        Number(draftPrices.lower) || DEFAULT_TIER_PRICES.lower
      ),
      mid: Math.max(100, Number(draftPrices.mid) || DEFAULT_TIER_PRICES.mid),
      upper: Math.max(
        100,
        Number(draftPrices.upper) || DEFAULT_TIER_PRICES.upper
      ),
    };
    saveTierPrices(sanitized);
    setTierPrices(sanitized);
    setDraftPrices(sanitized);
    flashBanner("Updated demo seat category prices across 3D booking pages.");
  };

  const handleResetTierPrices = () => {
    const defaults = resetTierPrices();
    setTierPrices(defaults);
    setDraftPrices(defaults);
    flashBanner("Restored default tier prices.");
  };

  const handleSeedSampleBooking = () => {
    const targetMatch =
      matchScope === "all" ? UPCOMING_MATCHES[0] : UPCOMING_MATCHES.find((m) => m.id === matchScope) ?? UPCOMING_MATCHES[0];
    const booked = getBookedSeatIdsForMatch(targetMatch.id);
    const openSeats = STADIUM_SEATS.filter((s) => !booked.has(s.id)).slice(
      0,
      2
    );
    if (openSeats.length === 0) {
      flashBanner("No open seats remain to seed for this match.");
      return;
    }

    const res = createDemoBooking({
      matchId: targetMatch.id,
      seatIds: openSeats.map((s) => s.id),
      attendeeName: "Demo Spectator",
      attendeeEmail: "demo.guest@stadium360.local",
      attendeePhone: "9876501234",
      paymentMethodLabel: "Admin Sample Seed",
    });

    if (res.ok) {
      refreshFromStorage();
      flashBanner(
        `Created sample demo booking ${res.booking.bookingId} (${openSeats
          .map((s) => s.id)
          .join(", ")}).`
      );
    } else {
      flashBanner(res.error);
    }
  };

  const handleDeleteBooking = (bookingId: string) => {
    const next = deleteDemoBooking(bookingId);
    setBookings(next);
    flashBanner(`Released seats from booking ${bookingId}.`);
  };

  const handleResetAllBookings = () => {
    resetAllDemoBookings();
    setBookings([]);
    flashBanner("Cleared all user demo bookings from LocalStorage.");
  };

  if (!loaded) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-400">
        Loading Stadium360 demonstration dashboard...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Clear Demonstration Notice */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-orange-500/35 bg-orange-500/10 p-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-orange-300">
              Demonstration Dashboard — Not a Secured Production Admin Panel
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Statistics, seat availability, tier price overrides, and recent
              bookings below are computed live from your browser&apos;s{" "}
              <code>localStorage</code> records and seeded demo baseline.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSeedSampleBooking}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-200 transition hover:bg-sky-500/25"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Seed Sample Booking
          </button>
          <button
            type="button"
            onClick={handleResetAllBookings}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-200 transition hover:bg-red-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Bookings
          </button>
        </div>
      </div>

      {/* Header & Scope Filter */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="blue">
              <BarChart3 className="h-3.5 w-3.5" />
              Live LocalStorage Telemetry
            </Badge>
            <Badge variant="orange">DEMO ADMIN</Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Stadium360 Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor seat inventory, category occupancy, demo revenue, and
            booking history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="admin-match-scope"
            className="text-xs font-bold text-slate-400"
          >
            Match Scope:
          </label>
          <select
            id="admin-match-scope"
            value={matchScope}
            onChange={(e) => setMatchScope(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#11131a] px-3.5 py-2.5 text-xs font-semibold text-white outline-none focus:border-orange-500"
          >
            <option value="all">
              All Matches ({UPCOMING_MATCHES.length} × {STADIUM_SEATS.length}{" "}
              seats)
            </option>
            {UPCOMING_MATCHES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.homeTeam.code} vs {m.awayTeam.code} — {m.dateLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      {statusBanner && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {statusBanner}
        </div>
      )}

      {/* KPI Metrics Grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Seats</span>
            <Layers className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-white">
            {stats.totalSeats.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {STADIUM_SEATS.length} seats / match
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Available Seats</span>
            <Armchair className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-400">
            {stats.availableSeats.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {100 - stats.occupancyPercent}% inventory open
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Booked Seats</span>
            <Ticket className="h-4 w-4 text-orange-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-orange-400">
            {stats.bookedSeats.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {stats.userBookedSeats} user + {stats.seededBookedSeats} demo seed
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Demo Ticket Revenue</span>
            <IndianRupee className="h-4 w-4 text-orange-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-white">
            {formatINR(stats.demoRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Sub: {formatINR(stats.demoSubtotal)} + Fee:{" "}
            {formatINR(stats.demoConvenienceFees)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">User Bookings</span>
            <Users className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-sky-400">
            {stats.totalBookingsCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Avg: {formatINR(stats.averageBookingValue)} / order
          </p>
        </div>
      </div>

      {/* Middle Row: Seat Categories & Match Breakdown */}
      <div className="mb-8 grid gap-6 lg:grid-cols-12">
        {/* Seat Categories & Price Management */}
        <section className="rounded-2xl border border-white/10 bg-[#11131a] p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-white">
                Seat Categories &amp; Demo Pricing
              </h2>
              <p className="text-xs text-slate-400">
                Live inventory and LocalStorage ticket price controls per tier.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetTierPrices}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:bg-white/10"
              >
                Reset Prices
              </button>
              <button
                type="button"
                onClick={handleSaveTierPrices}
                className="rounded-lg bg-orange-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-orange-400"
              >
                Save Prices
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {stats.categoryBreakdown.map((cat) => (
              <div
                key={cat.tier}
                className="rounded-xl border border-white/10 bg-[#090b10] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold text-white">
                      {cat.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Total: <strong className="text-slate-200">{cat.totalSeats}</strong>{" "}
                      • Available:{" "}
                      <strong className="text-emerald-400">
                        {cat.availableSeats}
                      </strong>{" "}
                      • Booked:{" "}
                      <strong className="text-orange-300">
                        {cat.bookedSeats}
                      </strong>{" "}
                      ({cat.userBookedSeats} user)
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[10px] uppercase text-slate-500">
                        User Rev
                      </p>
                      <p className="font-mono text-xs font-bold text-sky-300">
                        {formatINR(cat.userRevenue)}
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor={`price-${cat.tier}`}
                        className="block text-[10px] uppercase text-slate-500"
                      >
                        Price (₹)
                      </label>
                      <input
                        id={`price-${cat.tier}`}
                        type="number"
                        min={100}
                        step={50}
                        value={draftPrices[cat.tier as SeatTier]}
                        onChange={(e) =>
                          setDraftPrices((prev) => ({
                            ...prev,
                            [cat.tier]: Number(e.target.value),
                          }))
                        }
                        className="w-24 rounded-lg border border-white/15 bg-[#11131a] px-2.5 py-1 font-mono text-xs font-bold text-white outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-sky-500"
                    style={{ width: `${cat.occupancyPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Match Occupancy Statistics */}
        <section className="rounded-2xl border border-white/10 bg-[#11131a] p-6 lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-extrabold text-white">
              Match Booking Statistics
            </h2>
            <p className="text-xs text-slate-400">
              Seat utilization and demo revenue across scheduled fixtures.
            </p>
          </div>

          <div className="space-y-3">
            {stats.matchBreakdown.map((m) => (
              <div
                key={m.matchId}
                className="rounded-xl border border-white/10 bg-[#090b10] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-white">
                      {m.matchTitle}
                    </p>
                    <p className="text-[11px] text-slate-400">{m.dateLabel}</p>
                  </div>
                  <Link
                    href={`/matches/${m.matchId}/seats`}
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-sky-300 hover:bg-white/10"
                  >
                    3D View
                  </Link>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">
                    {m.bookedSeats}/{m.totalSeats} booked ({m.occupancyPercent}%)
                  </span>
                  <span className="font-mono font-bold text-orange-300">
                    {m.userBookingsCount} orders • {formatINR(m.userRevenue)}
                  </span>
                </div>

                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 to-orange-500"
                    style={{ width: `${m.occupancyPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Recent Bookings Ledger */}
      <section className="rounded-2xl border border-white/10 bg-[#11131a] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-white">
              Recent LocalStorage Bookings ({stats.recentBookings.length})
            </h2>
            <p className="text-xs text-slate-400">
              Every confirmed demo booking persists locally and blocks duplicate
              seat reservations.
            </p>
          </div>
          <Link
            href="/seats"
            className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-400"
          >
            + New Demo Booking
          </Link>
        </div>

        {stats.recentBookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#090b10] p-10 text-center text-xs text-slate-400">
            No user bookings recorded yet in <code>localStorage</code>. Complete
            a demo checkout or click <strong>Seed Sample Booking</strong> above
            to see live booking analytics.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4">Booking ID</th>
                  <th className="py-3 pr-4">Match</th>
                  <th className="py-3 pr-4">Spectator</th>
                  <th className="py-3 pr-4">Seats</th>
                  <th className="py-3 pr-4">Demo Total</th>
                  <th className="py-3 pr-4">Created</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stats.recentBookings.map((b) => (
                  <tr key={b.bookingId} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 pr-4 font-mono font-bold text-orange-300">
                      {b.bookingId}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-white">
                      {b.matchTitle}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-slate-200">
                        {b.attendeeName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {b.attendeeEmail}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-emerald-300">
                      {b.seatIds.join(", ")}
                    </td>
                    <td className="py-3.5 pr-4 font-mono font-bold text-white">
                      {formatINR(b.totalAmount)}
                    </td>
                    <td className="py-3.5 pr-4 text-[11px] text-slate-400">
                      {new Date(b.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/ticket/${encodeURIComponent(b.bookingId)}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-bold text-sky-200 hover:bg-sky-500/20"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          QR
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(b.bookingId)}
                          aria-label={`Delete ${b.bookingId}`}
                          className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:border-red-500/40 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
