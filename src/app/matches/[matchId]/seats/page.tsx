import { StagePlaceholder } from "@/components/ui/StagePlaceholder";

export default async function MatchSeatsPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;

  return (
    <StagePlaceholder
      title={`3D Seat Selection (${matchId})`}
      stageLabel="Scheduled for Stage 4"
      description="Match-specific 3D seat availability, stand filters, and live price calculation will be built here."
    />
  );
}
