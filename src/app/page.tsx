import Link from "next/link";
import {
  ArrowRight,
  Armchair,
  Compass,
  Eye,
  QrCode,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  STADIUM_METRICS,
  STADIUM_NAME,
  STADIUM_STANDS_PREVIEW,
  TOURNAMENT_NAME,
  UPCOMING_MATCHES,
} from "@/data/matches";
import { Badge } from "@/components/ui/Badge";
import { MatchCard } from "@/components/ui/MatchCard";

const EXPERIENCE_STEPS = [
  {
    step: "01",
    title: "Explore the 3D Oval",
    description:
      "Orbit, pan, and zoom around three tiered stands, floodlights, VIP pavilion, and central 22-yard pitch.",
    icon: Compass,
    accent: "text-sky-400",
  },
  {
    step: "02",
    title: "Pick Your Exact Seat",
    description:
      "Filter by stand or block and click individual red or blue seats directly via 3D raycasting.",
    icon: Armchair,
    accent: "text-orange-400",
  },
  {
    step: "03",
    title: "Preview Real Sightline",
    description:
      "Move the camera into your selected seat's eye-level coordinates to inspect the pitch view.",
    icon: Eye,
    accent: "text-sky-400",
  },
  {
    step: "04",
    title: "Instant Demo QR Pass",
    description:
      "Complete demo checkout and receive a scannable digital QR ticket saved locally in your browser.",
    icon: QrCode,
    accent: "text-orange-400",
  },
];

export default function HomePage() {
  return (
    <div className="bg-stadium-grid relative overflow-hidden">
      {/* Ambient Radial Stadium Glows */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-orange-500/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-20 right-1/4 h-96 w-96 rounded-full bg-sky-500/15 blur-[130px]" />

      {/* 1. HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center gap-2.5">
              <Badge variant="orange">
                <Trophy className="h-3.5 w-3.5" />
                {TOURNAMENT_NAME}
              </Badge>
              <Badge variant="blue">
                <ShieldCheck className="h-3.5 w-3.5" />
                Interactive 3D Ticketing Demo
              </Badge>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              See Your Exact{" "}
              <span className="bg-gradient-to-r from-orange-400 via-orange-300 to-sky-400 bg-clip-text text-transparent">
                Pitch Sightline
              </span>{" "}
              Before You Book.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Welcome to <strong className="text-white">{STADIUM_NAME}</strong>.
              Tour a three-tier 3D cricket arena, click any seat across 8 stands
              and 24 blocks, jump straight into that seat&apos;s viewing angle,
              and generate an instant QR e-ticket.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/explore"
                className="glow-orange inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3.5 text-sm font-bold text-white transition hover:from-orange-400 hover:to-orange-500"
              >
                <Compass className="h-4 w-4" />
                Explore 3D Stadium
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/seats"
                className="glow-blue inline-flex items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 px-6 py-3.5 text-sm font-bold text-sky-200 transition hover:bg-sky-500/20"
              >
                <Armchair className="h-4 w-4 text-sky-400" />
                Select 3D Seats
              </Link>

              <a
                href="#upcoming-matches"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-slate-300 transition hover:text-white"
              >
                View Match Schedule
              </a>
            </div>

            {/* Stadium Key Metrics */}
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STADIUM_METRICS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-[#11131a]/80 p-3.5"
                >
                  <p className="text-lg font-extrabold text-white">
                    {item.value}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-300">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Hero: Stadium Exploration Entry Card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#151822] to-[#0c0e14] p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                    3D Arena Blueprint
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-white">
                    {STADIUM_NAME}
                  </h2>
                </div>
                <Badge variant="emerald">
                  <Sparkles className="h-3 w-3" />
                  3 Tiers Active
                </Badge>
              </div>

              {/* Stylized Oval Arena Diagram Preview (Placeholder before Stage 3 WebGL) */}
              <div className="relative mx-auto my-6 flex h-56 items-center justify-center rounded-2xl border border-white/10 bg-[#07090e] p-4">
                <div className="flex h-44 w-64 items-center justify-center rounded-full border-2 border-sky-500/40 bg-sky-500/5 shadow-[0_0_50px_-15px_rgba(14,165,233,0.45)]">
                  <div className="flex h-32 w-48 items-center justify-center rounded-full border-2 border-orange-500/50 bg-orange-500/5">
                    <div className="flex h-20 w-32 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-950/60">
                      <div className="h-10 w-3 rounded-sm border border-amber-200/40 bg-amber-100/20" />
                    </div>
                  </div>
                </div>
                <span className="absolute top-3 left-3 rounded-md bg-white/5 px-2 py-1 font-mono text-[10px] text-slate-300">
                  VIP PAVILION • NORTH
                </span>
                <span className="absolute right-3 bottom-3 rounded-md bg-orange-500/15 px-2 py-1 font-mono text-[10px] text-orange-300">
                  22-YD PITCH
                </span>
              </div>

              {/* Quick Stand Tier Summary */}
              <div className="space-y-2.5">
                {STADIUM_STANDS_PREVIEW.slice(0, 3).map((stand) => (
                  <div
                    key={stand.id}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{stand.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {stand.tierLabel} • Blocks {stand.blocks.join(", ")}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-orange-300">
                      ₹{stand.basePrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link
                  href="/explore"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  <Compass className="h-4 w-4 text-sky-400" />
                  3D Tour
                </Link>
                <Link
                  href="/matches/cpc-2026-m01/seats"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-sky-400"
                >
                  <Armchair className="h-4 w-4" />
                  Pick Seats
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS / INTERACTIVE CAPABILITIES */}
      <section className="border-y border-white/10 bg-[#0b0d13]/80 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
                Smart Booking Workflow
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                Built Around True 3D Spectator Perspective
              </h2>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 text-xs font-bold text-orange-400 transition hover:text-orange-300"
            >
              Launch Stadium Exploration
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXPERIENCE_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/10 bg-[#11131a] p-5 transition hover:border-white/20"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                      <Icon className={`h-5 w-5 ${item.accent}`} />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-500">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. UPCOMING CRICKET MATCHES */}
      <section
        id="upcoming-matches"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="orange" className="mb-2">
              {TOURNAMENT_NAME}
            </Badge>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Upcoming Fixtures at {STADIUM_NAME}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Choose a match to open the interactive 3D seating bowl and lock in
              your view.
            </p>
          </div>

          <Link
            href="/matches"
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10 sm:self-auto"
          >
            All Fixtures
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {UPCOMING_MATCHES.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      </section>

      {/* 4. STANDS OVERVIEW & FINAL TICKET BOOKING CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-orange-500/30 bg-gradient-to-r from-[#17120e] via-[#11131a] to-[#0d1722] p-8 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Badge variant="blue" className="mb-3">
                Ready for Matchday?
              </Badge>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Lock Your Seat in 3D &amp; Generate an Instant QR Pass
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">
                Compare Lower Red Bowl seats right behind the boundary rope with
                elevated Electric Blue Club views, then complete a fast demo
                checkout stored locally.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                href="/seats"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-400 hover:to-orange-500"
              >
                <Armchair className="h-4 w-4" />
                Start Booking
              </Link>
              <Link
                href="/my-tickets"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                My Tickets
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
