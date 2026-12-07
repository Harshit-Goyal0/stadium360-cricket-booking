"use client";

import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  QrCode,
  ShieldAlert,
} from "lucide-react";
import type { Seat } from "@/types/stadium";
import { UPCOMING_MATCHES } from "@/data/matches";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import {
  createDemoBooking,
  getBookedSeatIdsForMatch,
  getDraftSelection,
} from "@/lib/bookingStore";
import { calculateBookingPrice, formatINR } from "@/lib/pricing";
import { getEffectiveSeatPrice, getTierPrices } from "@/lib/adminConfigStore";
import { Badge } from "@/components/ui/Badge";

const DEMO_PAYMENT_METHODS = [
  {
    id: "demo-upi",
    label: "Simulated Demo UPI",
    hint: "Instant simulated approval — no real bank account used",
  },
  {
    id: "demo-wallet",
    label: "Stadium360 Sandbox Wallet",
    hint: "Pre-loaded academic project credits",
  },
  {
    id: "demo-pass",
    label: "Test Event Voucher",
    hint: "One-click demo pass confirmation",
  },
];

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryMatchId = searchParams.get("matchId");

  const [matchId, setMatchId] = useState<string>(
    queryMatchId ?? UPCOMING_MATCHES[0].id
  );
  const [seatIds, setSeatIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [attendeeName, setAttendeeName] = useState("");
  const [attendeeEmail, setAttendeeEmail] = useState("");
  const [attendeePhone, setAttendeePhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(
    DEMO_PAYMENT_METHODS[0].label
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const seatMap = useMemo(() => {
    const prices = loaded ? getTierPrices() : undefined;
    return new Map(
      STADIUM_SEATS.map((s) => [
        s.id,
        { ...s, price: getEffectiveSeatPrice(s, prices) },
      ])
    );
  }, [loaded]);

  useEffect(() => {
    const draft = getDraftSelection();
    const resolvedMatchId =
      queryMatchId ?? draft?.matchId ?? UPCOMING_MATCHES[0].id;
    setMatchId(resolvedMatchId);

    const booked = getBookedSeatIdsForMatch(resolvedMatchId);
    if (draft && draft.matchId === resolvedMatchId) {
      setSeatIds(
        draft.seatIds.filter((id) => seatMap.has(id) && !booked.has(id))
      );
    } else {
      setSeatIds([]);
    }
    setLoaded(true);
  }, [queryMatchId, seatMap]);

  const match =
    UPCOMING_MATCHES.find((m) => m.id === matchId) ?? UPCOMING_MATCHES[0];

  const selectedSeats = useMemo(
    () =>
      seatIds
        .map((id) => seatMap.get(id))
        .filter((s): s is Seat => Boolean(s)),
    [seatIds, seatMap]
  );

  const pricing = calculateBookingPrice(selectedSeats);

  const handleConfirmDemoBooking = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!attendeeName.trim() || attendeeName.trim().length < 2) {
      setError("Please enter the attendee's full name.");
      return;
    }
    if (!attendeeEmail.includes("@")) {
      setError("Please enter a valid email address for the demo pass.");
      return;
    }
    if (attendeePhone.trim().length < 7) {
      setError("Please enter a valid contact phone number.");
      return;
    }

    setSubmitting(true);
    const result = createDemoBooking({
      matchId: match.id,
      seatIds,
      attendeeName,
      attendeeEmail,
      attendeePhone,
      paymentMethodLabel: paymentMethod,
    });

    if (!result.ok) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    router.push(`/ticket/${encodeURIComponent(result.booking.bookingId)}`);
  };

  if (!loaded) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-400">
        Preparing demo checkout...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Prominent DEMO ONLY Banner */}
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-orange-500/40 bg-orange-500/10 p-4 text-xs text-orange-100">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />
        <div>
          <p className="text-sm font-extrabold text-orange-300">
            DEMO ONLY — SIMULATED CHECKOUT
          </p>
          <p className="mt-0.5 text-slate-300">
            This is a simulated college project checkout. Do{" "}
            <strong>not</strong> enter real credit card, debit card, or banking
            credentials. Bookings are saved locally in your browser&apos;s{" "}
            <code>localStorage</code> and instantly generate a digital QR pass.
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="blue" className="mb-2">
            Step 3 of 3 • Simulated Confirmation
          </Badge>
          <h1 className="text-3xl font-extrabold text-white">Demo Checkout</h1>
        </div>

        <Link
          href={`/booking-summary?matchId=${encodeURIComponent(match.id)}`}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Summary
        </Link>
      </div>

      {selectedSeats.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#11131a] p-12 text-center">
          <h2 className="text-lg font-bold text-white">
            Your seat cart is empty or seats were already booked
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Return to the 3D stadium to pick available seats.
          </p>
          <Link
            href={`/matches/${encodeURIComponent(match.id)}/seats`}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-xs font-bold text-white hover:bg-orange-400"
          >
            Select 3D Seats
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleConfirmDemoBooking}
          className="grid gap-6 lg:grid-cols-12"
        >
          {/* Left: Attendee & Simulated Payment */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#11131a] p-6">
              <h2 className="text-base font-extrabold text-white">
                Spectator Details (For Digital Ticket)
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="attendee-name"
                    className="mb-1.5 block text-xs font-bold text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="attendee-name"
                    type="text"
                    required
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="e.g., Rohan Deshmukh"
                    className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-orange-500"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="attendee-email"
                      className="mb-1.5 block text-xs font-bold text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="attendee-email"
                      type="email"
                      required
                      value={attendeeEmail}
                      onChange={(e) => setAttendeeEmail(e.target.value)}
                      placeholder="rohan@college.edu"
                      className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="attendee-phone"
                      className="mb-1.5 block text-xs font-bold text-slate-300"
                    >
                      Demo Contact Number
                    </label>
                    <input
                      id="attendee-phone"
                      type="tel"
                      required
                      value={attendeePhone}
                      onChange={(e) => setAttendeePhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-white/10 bg-[#090b10] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11131a] p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-white">
                  Simulated Payment Method
                </h2>
                <Badge variant="orange">DEMO ONLY</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Choose a mock payment mode. No card numbers or CVV required.
              </p>

              <div className="mt-4 space-y-2.5">
                {DEMO_PAYMENT_METHODS.map((method) => {
                  const selected = paymentMethod === method.label;
                  return (
                    <label
                      key={method.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                        selected
                          ? "border-orange-500/60 bg-orange-500/10"
                          : "border-white/10 bg-[#090b10] hover:border-white/25"
                      }`}
                    >
                      <input
                        type="radio"
                        name="demo-payment"
                        checked={selected}
                        onChange={() => setPaymentMethod(method.label)}
                        className="mt-1 accent-orange-500"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">
                          {method.label}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {method.hint}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Right: Order Review & Confirm CTA */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-white/10 bg-[#11131a] p-6">
              <h2 className="text-base font-extrabold text-white">
                Order Confirmation
              </h2>
              <p className="mt-1 text-xs font-semibold text-sky-400">
                {match.title}
              </p>
              <p className="text-[11px] text-slate-400">
                {match.dateLabel} • {match.timeLabel}
              </p>

              <div className="mt-4 max-h-48 space-y-2 overflow-y-auto pr-1">
                {selectedSeats.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#090b10] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-emerald-300">
                        {s.id}
                      </span>
                      <p className="text-[10px] text-slate-400">
                        {s.standName} • {s.tierLabel}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-white">
                      {formatINR(s.price)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal ({pricing.seatCount} seats)</span>
                  <span className="font-mono text-slate-200">
                    {formatINR(pricing.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Demo Convenience Fee (6%)</span>
                  <span className="font-mono text-slate-200">
                    {formatINR(pricing.convenienceFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-extrabold text-white">
                  <span>Demo Total</span>
                  <span className="font-mono text-lg text-orange-400">
                    {formatINR(pricing.totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3.5 text-xs font-extrabold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-400 hover:to-orange-500 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting
                  ? "Generating QR Ticket..."
                  : "Confirm Demo Booking & Generate QR"}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <Lock className="h-3 w-3" />
                <QrCode className="h-3 w-3" />
                Duplicate seat check runs automatically before issue
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-400">
          Loading demo checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
