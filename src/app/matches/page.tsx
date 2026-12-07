"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Armchair,
  Calendar,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  STADIUM_NAME,
  TOURNAMENT_NAME,
  UPCOMING_MATCHES,
} from "@/data/matches";
import { STADIUM_SEATS } from "@/lib/stadiumLayout";
import { getBookedSeatIdsForMatch } from "@/lib/bookingStore";
import { formatINR } from "@/lib/pricing";
import { Badge } from "@/components/ui/Badge";

export default function MatchesPage() {
  const [query, setQuery] = useState("");
  const [availabilityByMatch, setAvailabilityByMatch] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    const counts: Record<string, number> = {};
    for (const match of UPCOMING_MATCHES) {
      const booked = getBookedSeatIdsForMatch(match.id);
      counts[match.id] = STADIUM_SEATS.length - booked.size;
    }
    setAvailabilityByMatch(counts);
  }, []);

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return UPCOMING_MATCHES;
    return UPCOMING_MATCHES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.homeTeam.name.toLowerCase().includes(q) ||
        m.awayTeam.name.toLowerCase().includes(q) ||
        m.dateLabel.toLowerCase().includes(q) ||
        (m.tag ?? "").toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <Badge variant="orange" className="mb-2">
            <Trophy className="h-3.5 w-3.5" />
            {TOURNAMENT_NAME}
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Select a Cricket Match
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Pick a fixture at {STADIUM_NAME} to launch the interactive 3D stadium
            and choose your exact seat.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search teams, match, date..."
            className="w-full rounded-xl border border-white/10 bg-[#11131a] py-2.5 pr-4 pl-10 text-xs font-medium text-white placeholder:text-slate-500 outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {/* Matches Grid */}
      {filteredMatches.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#11131a] p-12 text-center">
          <p className="text-sm font-bold text-white">
            No fixtures matched &ldquo;{query}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-3 text-xs font-semibold text-orange-400 hover:text-orange-300"
          >
            Reset search filter
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredMatches.map((match) => {
            const remaining =
              availabilityByMatch[match.id] ?? STADIUM_SEATS.length;
            const occupancyPct = Math.round(
              ((STADIUM_SEATS.length - remaining) / STADIUM_SEATS.length) * 100
            );

            return (
              <article
                key={match.id}
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#11131a] p-6 transition hover:border-orange-500/40"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-1"
                  style={{
                    background: `linear-gradient(90deg, ${match.homeTeam.primaryColor}, ${match.awayTeam.primaryColor})`,
                  }}
                />

                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {match.matchNumber}
                    </span>
                    {match.tag && (
                      <Badge variant="blue">
                        <Sparkles className="h-3 w-3" />
                        {match.tag}
                      </Badge>
                    )}
                  </div>

                  {/* Teams */}
                  <div className="mb-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border border-white/10 bg-[#090b10] p-4">
                    <div>
                      <span
                        className="mb-1.5 inline-flex h-9 w-12 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                        style={{ backgroundColor: match.homeTeam.primaryColor }}
                      >
                        {match.homeTeam.code}
                      </span>
                      <p className="text-sm font-bold text-white">
                        {match.homeTeam.name}
                      </p>
                    </div>

                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-extrabold text-slate-300">
                      VS
                    </span>

                    <div className="text-right">
                      <span
                        className="mb-1.5 inline-flex h-9 w-12 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                        style={{ backgroundColor: match.awayTeam.primaryColor }}
                      >
                        {match.awayTeam.code}
                      </span>
                      <p className="text-sm font-bold text-white">
                        {match.awayTeam.name}
                      </p>
                    </div>
                  </div>

                  {/* Schedule & Venue */}
                  <div className="mb-4 space-y-1.5 text-xs text-slate-300">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-orange-400" />
                        {match.dateLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-sky-400" />
                        {match.timeLabel}
                      </span>
                    </div>
                    <p className="inline-flex items-center gap-1.5 text-slate-400">
                      <MapPin className="h-3.5 w-3.5" />
                      {match.venue}, {match.city}
                    </p>
                  </div>

                  {/* Live 3D Seat Availability */}
                  <div className="mb-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Live 3D Seats Available
                      </span>
                      <span className="font-mono font-bold text-emerald-400">
                        {remaining} / {STADIUM_SEATS.length} open
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-sky-500"
                        style={{ width: `${occupancyPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">
                      Tickets from
                    </p>
                    <p className="text-lg font-extrabold text-white">
                      {formatINR(match.startingPrice)}
                    </p>
                  </div>

                  <Link
                    href={`/matches/${match.id}/seats`}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-400 hover:to-orange-500"
                  >
                    <Armchair className="h-4 w-4" />
                    Select 3D Seats
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
