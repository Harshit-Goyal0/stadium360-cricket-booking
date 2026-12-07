import { UPCOMING_MATCHES } from "@/data/matches";
import { SeatSelectionWorkspace } from "@/components/booking/SeatSelectionWorkspace";

export default function SeatsPage() {
  return <SeatSelectionWorkspace initialMatchId={UPCOMING_MATCHES[0].id} />;
}
