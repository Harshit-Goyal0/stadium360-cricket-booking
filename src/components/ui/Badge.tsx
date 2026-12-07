import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "orange" | "blue" | "neutral" | "emerald";
  className?: string;
}

const VARIANT_STYLES: Record<NonNullable<BadgeProps["variant"]>, string> = {
  orange:
    "border-orange-500/30 bg-orange-500/10 text-orange-300",
  blue:
    "border-sky-500/30 bg-sky-500/10 text-sky-300",
  emerald:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  neutral:
    "border-white/10 bg-white/5 text-slate-300",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${VARIANT_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
