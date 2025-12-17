import { getPlayerTicket } from "@/actions/game";
import { redirect } from "next/navigation";
import { LiveTicket } from "./live-ticket";

type Params = Promise<{ gameId: string }>;

export default async function TicketPage({ params }: { params: Params }) {
  const { gameId } = await params;
  const ticket = await getPlayerTicket(gameId);

  if (!ticket) {
      redirect(`/play/${gameId}/join`);
  }

  return <LiveTicket gameId={gameId} ticket={ticket} />;
}
