import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface StagePlaceholderProps {
  title: string;
  stageLabel: string;
  description: string;
}

export function StagePlaceholder({
  title,
  stageLabel,
  description,
}: StagePlaceholderProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <Badge variant="blue" className="mb-4">
        <Construction className="h-3.5 w-3.5" />
        {stageLabel}
      </Badge>
      <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
        {description}
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Homepage
      </Link>
    </div>
  );
}
