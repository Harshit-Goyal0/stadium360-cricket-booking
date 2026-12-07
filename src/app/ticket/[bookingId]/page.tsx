"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Ticket } from "lucide-react";
import type { BookingRecord } from "@/types/stadium";
import { getSavedBookings } from "@/lib/bookingStore";
import { QRCodeTicket } from "@/components/booking/QRCodeTicket";

export default function TicketDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = use(params);
  const decodedId = decodeURIComponent(bookingId);

  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const all = getSavedBookings();
    const found = all.find((b) => b.bookingId === decodedId) ?? null;
    setBooking(found);
    setLoaded(true);
  }, [decodedId]);

  if (!loaded) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-400">
        Loading your digital QR ticket...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Ticket className="mx-auto mb-3 h-10 w-10 text-slate-500" />
        <h1 className="text-2xl font-extrabold text-white">
          Demo Ticket Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          No local booking found for ID{" "}
          <code className="font-mono text-orange-300">{decodedId}</code>. Demo
          tickets are stored in your current browser&apos;s{" "}
          <code>localStorage</code>.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/my-tickets"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-white hover:bg-white/10"
          >
            View My Tickets
          </Link>
          <Link
            href="/seats"
            className="rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-400"
          >
            Book 3D Seats
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2 text-emerald-400">
          <CheckCircle2 className="h-5 w-5" />
          <h1 className="text-xl font-extrabold text-white sm:text-2xl">
            Digital Match Pass Ready
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/my-tickets"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            All My Tickets
          </Link>
          <Link
            href="/seats"
            className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-400"
          >
            Book Another Seat
          </Link>
        </div>
      </div>

      <QRCodeTicket booking={booking} />
    </div>
  );
}
