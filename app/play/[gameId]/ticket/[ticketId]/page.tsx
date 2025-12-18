import { TicketLoader } from "@/components/ticket-loader";

export default async function Page({
    params,
}: {
    params: Promise<{ gameId: string; ticketId: string }>;
}) {
    const { gameId, ticketId } = await params;
    return <TicketLoader gameId={gameId} ticketId={ticketId} />;
}
