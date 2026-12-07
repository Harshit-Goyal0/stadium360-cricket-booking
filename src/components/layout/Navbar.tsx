"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Menu,
  X,
  Ticket,
  LayoutDashboard,
  Armchair,
  Trophy,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Trophy },
  { href: "/matches", label: "Matches", icon: Trophy },
  { href: "/explore", label: "Explore 3D", icon: Compass },
  { href: "/seats", label: "3D Seats", icon: Armchair },
  { href: "/my-tickets", label: "My Tickets", icon: Ticket },
  { href: "/admin", label: "Admin", icon: LayoutDashboard },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#06070a]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-sky-500 text-sm font-black text-white shadow-lg shadow-orange-500/25">
            360
          </div>
          <div className="flex flex-col">
            <span className="text-base font-extrabold tracking-tight text-white">
              STADIUM<span className="text-orange-400">360</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-400">
              Crescent Oval Arena
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Primary CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <Link
            href="/seats"
            className="hidden items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-orange-500 to-sky-500 px-4 py-2 text-xs font-bold tracking-wide text-white shadow-lg shadow-orange-500/20 transition hover:brightness-110 sm:inline-flex"
          >
            <Armchair className="h-4 w-4" />
            Book 3D Seats
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="border-t border-white/10 bg-[#0b0d13] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? "bg-orange-500/15 text-orange-300"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 text-sky-400" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
