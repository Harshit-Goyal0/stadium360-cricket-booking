"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Calendar,
  CheckCircle2,
  Eye,
  MapPin,
  Printer,
  QrCode,
  ShieldAlert,
  User,
} from "lucide-react";
import type { BookingRecord } from "@/types/stadium";
import { buildTicketQRPayload } from "@/lib/qrPayload";
import { formatINR } from "@/lib/pricing";
import { STADIUM_NAME } from "@/data/matches";
import { Badge } from "@/components/ui/Badge";

interface QRCodeTicketProps {
  booking: BookingRecord;
}

export function QRCodeTicket({ booking }: QRCodeTicketProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    const payload = buildTicketQRPayload(booking);

    QRCode.toDataURL(payload, {
      width: 240,
      margin: 2,
      color: {
        dark: "#090b10",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });

    return () => {
      active = false;
    };
  }, [booking]);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#141720] via-[#101219] to-[#0b0f17] shadow-2xl">
      {/* Top Pass Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-orange-500/15 via-transparent to-sky-500/15 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-sky-500 text-xs font-black text-white">
            360
          </div>
          <div>
            <p className="text-xs font-extrabold tracking-wider text-white uppercase">
              STADIUM360 E-TICKET
            </p>
            <p className="font-mono text-[11px] text-slate-400">
              Booking ID: {booking.bookingId}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Confirmed
          </Badge>
          <Badge variant="orange">
            <ShieldAlert className="h-3.5 w-3.5" />
            DEMO ONLY
          </Badge>
        </div>
      </div>

      {/* Main Ticket Body */}
      <div className="grid gap-6 p-6 md:grid-cols-12">
        {/* Left: Match, Attendee & Seat Details */}
        <div className="space-y-5 md:col-span-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400">
              Crescent Premier Cup 2026
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              {booking.matchTitle}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-orange-400" />
                {booking.matchDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-sky-400" />
                {STADIUM_NAME}
              </span>
            </div>
          </div>

          {/* Attendee Box */}
          <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#080a0f] p-4 sm:grid-cols-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Pass Holder
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-white">
                <User className="h-3.5 w-3.5 text-orange-400" />
                {booking.attendeeName}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Email
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-300">
                {booking.attendeeEmail}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Payment Mode
              </p>
              <p className="mt-0.5 text-xs font-semibold text-sky-300">
                {booking.paymentMethodLabel}
              </p>
            </div>
          </div>

          {/* Seat Breakdown Table */}
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Reserved Seats ({booking.seatSummaries.length})
            </p>
            <div className="space-y-2">
              {booking.seatSummaries.map((seat) => (
                <div
                  key={seat.seatId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080a0f] px-4 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-emerald-300">
                        {seat.seatId}
                      </span>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                        {seat.tierLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-300">
                      Stand: <strong className="text-white">{seat.standName}</strong>{" "}
                      • Block <strong className="text-white">{seat.blockId}</strong>{" "}
                      • Row <strong className="text-white">{seat.row}</strong> •
                      Seat <strong className="text-white">{seat.seatNumber}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-orange-300">
                      {formatINR(seat.price)}
                    </span>
                    <Link
                      href={`/seat-view?matchId=${encodeURIComponent(
                        booking.matchId
                      )}&seatId=${encodeURIComponent(seat.seatId)}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-bold text-sky-300 transition hover:bg-sky-500/20 print:hidden"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      3D View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Price Totals */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs">
            <div className="flex flex-wrap gap-4 text-slate-400">
              <span>
                Subtotal:{" "}
                <strong className="font-mono text-slate-200">
                  {formatINR(booking.subtotal)}
                </strong>
              </span>
              <span>
                Demo Fee:{" "}
                <strong className="font-mono text-slate-200">
                  {formatINR(booking.convenienceFee)}
                </strong>
              </span>
            </div>
            <div className="text-sm font-extrabold text-white">
              Total Paid (Demo):{" "}
              <span className="font-mono text-base text-orange-400">
                {formatINR(booking.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Scannable QR Code Stub */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-dashed border-white/20 bg-[#080a0f] p-5 text-center md:col-span-4">
          <div className="w-full">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-orange-400">
              <QrCode className="h-3.5 w-3.5" />
              Gate Scan Pass
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Present this QR code at Crescent Oval Arena entry gate.
            </p>
          </div>

          <div className="my-5 rounded-2xl bg-white p-3 shadow-lg">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Ticket for ${booking.bookingId}`}
                className="h-44 w-44"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center text-xs font-semibold text-slate-500">
                Generating QR...
              </div>
            )}
          </div>

          <div className="w-full space-y-2">
            <p className="font-mono text-[11px] font-bold text-slate-300">
              {booking.bookingId}
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10 print:hidden"
            >
              <Printer className="h-4 w-4 text-sky-400" />
              Print / Save PDF Ticket
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
