import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#06070a]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <p className="text-sm font-extrabold tracking-tight text-white">
            STADIUM<span className="text-orange-400">360</span>
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            Interactive 3D Cricket Stadium & Smart Seat Booking Platform.
            Fictional event branding (Crescent Premier Cup 2026). All checkout
            flows are simulated locally for academic demonstration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-400">
          <Link href="/matches" className="transition hover:text-white">
            Matches
          </Link>
          <Link href="/explore" className="transition hover:text-white">
            Explore 3D
          </Link>
          <Link href="/seats" className="transition hover:text-white">
            Seat Selection
          </Link>
          <Link href="/my-tickets" className="transition hover:text-white">
            My Tickets
          </Link>
          <Link href="/admin" className="transition hover:text-white">
            Admin Stats
          </Link>
        </div>
      </div>
    </footer>
  );
}
