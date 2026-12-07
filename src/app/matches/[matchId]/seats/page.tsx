import { UPCOMING_MATCHES } from "@/data/matches";
import { SeatSelectionWorkspace } from "@/components/booking/SeatSelectionWorkspace";

export default async function MatchSeatsPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  const resolvedId = UPCOMING_MATCHES.some((m) => m.id === matchId)
    ? matchId
    : UPCOMING_MATCHES[0].id;

  return <SeatSelectionWorkspace initialMatchId={resolvedId} />;
}
