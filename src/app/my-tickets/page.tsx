"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Armchair,
  Calendar,
  Eye,
  QrCode,
  Search,
  Ticket,
  Trash2,
} from "lucide-react";
import type { BookingRecord } from "@/types/stadium";
import { deleteDemoBooking, getSavedBookings } from "@/lib/bookingStore";
import { formatINR } from "@/lib/pricing";
import { Badge } from "@/components/ui/Badge";

export default function MyTicketsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [query, setQuery] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setBookings(getSavedBookings());
    setLoaded(true);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter(
      (b) =>
        b.bookingId.toLowerCase().includes(q) ||
        b.matchTitle.toLowerCase().includes(q) ||
        b.attendeeName.toLowerCase().includes(q) ||
        b.seatIds.some((id) => id.toLowerCase().includes(q))
    );
  }, [bookings, query]);

  const handleCancel = (bookingId: string) => {
    const updated = deleteDemoBooking(bookingId);
    setBookings(updated);
  };

  if (!loaded) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-400">
        Loading your saved demo tickets...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="blue">
              <Ticket className="h-3.5 w-3.5" />
              Saved in LocalStorage
            </Badge>
            <Badge variant="orange">DEMO PASSES</Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            My Tickets ({bookings.length})
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Access your QR passes, jump into 3D spectator seat views, or release
            demo bookings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {bookings.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search booking ID, seat..."
                className="w-full rounded-xl border border-white/10 bg-[#11131a] py-2.5 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 outline-none focus:border-orange-500"
              />
            </div>
          )}

          <Link
            href="/seats"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-orange-400"
          >
            <Armchair className="h-4 w-4" />
            Book New Seats
          </Link>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-[#11131a] p-14 text-center">
          <QrCode className="mx-auto mb-3 h-10 w-10 text-slate-500" />
          <h2 className="text-lg font-bold text-white">
            No Demo Tickets Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            Pick a cricket match, select your seats in the 3D stadium, and
            complete the simulated checkout to generate your first QR ticket.
          </p>
          <Link
            href="/matches"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3 text-xs font-bold text-white"
          >
            Browse Matches
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-10 text-center text-sm text-slate-400">
          No tickets match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => (
            <article
              key={booking.bookingId}
              className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-[#11131a] p-5 md:flex-row md:items-center"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-orange-300">
                    {booking.bookingId}
                  </span>
                  <Badge variant="emerald">Confirmed (Demo)</Badge>
                  <span className="text-xs text-slate-400">
                    • {booking.attendeeName}
                  </span>
                </div>

                <h2 className="text-lg font-extrabold text-white">
                  {booking.matchTitle}
                </h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-sky-400" />
                    {booking.matchDate}
                  </span>
                  <span>
                    Seats:{" "}
                    <strong className="font-mono text-emerald-300">
                      {booking.seatIds.join(", ")}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 md:justify-end">
                <div className="mr-2 text-left md:text-right">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    Total (Demo)
                  </p>
                  <p className="font-mono text-base font-extrabold text-white">
                    {formatINR(booking.totalAmount)}
                  </p>
                </div>

                <Link
                  href={`/seat-view?matchId=${encodeURIComponent(
                    booking.matchId
                  )}&seatId=${encodeURIComponent(booking.seatIds[0])}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3.5 py-2.5 text-xs font-bold text-sky-200 transition hover:bg-sky-500/20"
                >
                  <Eye className="h-4 w-4" />
                  3D Seat View
                </Link>

                <Link
                  href={`/ticket/${encodeURIComponent(booking.bookingId)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-orange-400"
                >
                  <QrCode className="h-4 w-4" />
                  QR Ticket
                </Link>

                <button
                  type="button"
                  onClick={() => handleCancel(booking.bookingId)}
                  aria-label={`Cancel demo booking ${booking.bookingId}`}
                  title="Release seats & delete demo ticket"
                  className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-400 transition hover:border-red-500/40 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
