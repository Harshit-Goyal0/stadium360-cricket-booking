import Link from "next/link";
import { Calendar, Clock, MapPin, ArrowUpRight, Sparkles } from "lucide-react";
import type { CricketMatch } from "@/types/stadium";
import { Badge } from "@/components/ui/Badge";

interface MatchCardProps {
  match: CricketMatch;
}

export function MatchCard({ match }: MatchCardProps) {
  const isHighDemand = match.baseOccupancyPercent >= 70;

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#11131a]/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/40 hover:shadow-[0_18px_40px_-20px_rgba(249,115,22,0.4)]">
      {/* Top gradient accent bar */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1 opacity-85"
        style={{
          background: `linear-gradient(90deg, ${match.homeTeam.primaryColor}, ${match.awayTeam.primaryColor})`,
        }}
      />

      <div>
        {/* Match header & badge */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="text-xs font-medium tracking-wider text-slate-400 uppercase">
            {match.matchNumber}
          </span>
          {match.tag ? (
            <Badge variant={isHighDemand ? "orange" : "blue"}>
              <Sparkles className="h-3 w-3" />
              {match.tag}
            </Badge>
          ) : null}
        </div>

        {/* Team Matchup */}
        <div className="mb-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border border-white/5 bg-[#090b10] p-4">
          <div className="flex flex-col items-start">
            <span
              className="mb-1.5 inline-flex h-9 w-12 items-center justify-center rounded-lg text-xs font-extrabold tracking-wider text-white shadow-inner"
              style={{ backgroundColor: match.homeTeam.primaryColor }}
            >
              {match.homeTeam.code}
            </span>
            <p className="text-sm font-bold text-white leading-tight">
              {match.homeTeam.name}
            </p>
          </div>

          <div className="flex flex-col items-center px-1">
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-extrabold tracking-widest text-slate-300">
              VS
            </span>
          </div>

          <div className="flex flex-col items-end text-right">
            <span
              className="mb-1.5 inline-flex h-9 w-12 items-center justify-center rounded-lg text-xs font-extrabold tracking-wider text-white shadow-inner"
              style={{ backgroundColor: match.awayTeam.primaryColor }}
            >
              {match.awayTeam.code}
            </span>
            <p className="text-sm font-bold text-white leading-tight">
              {match.awayTeam.name}
            </p>
          </div>
        </div>

        {/* Date, Time & Venue */}
        <div className="mb-5 space-y-2 text-xs text-slate-300">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-orange-400" />
              {match.dateLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              {match.timeLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-slate-500" />
            <span>
              {match.venue}, {match.city}
            </span>
          </div>
        </div>

        {/* Occupancy Indicator */}
        <div className="mb-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-400">Stand Capacity Filled</span>
            <span className="font-semibold text-slate-200">
              {match.baseOccupancyPercent}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${match.baseOccupancyPercent}%`,
                background:
                  "linear-gradient(90deg, #f97316 0%, #0ea5e9 100%)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Price + Booking CTA */}
      <div className="flex items-center justify-between border-t border-white/10 pt-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Seats from
          </p>
          <p className="text-lg font-extrabold text-white">
            ₹{match.startingPrice.toLocaleString("en-IN")}
          </p>
        </div>

        <Link
          href={`/matches/${match.id}/seats`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/20 transition-all hover:from-orange-400 hover:to-orange-500"
        >
          Pick 3D Seats
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
