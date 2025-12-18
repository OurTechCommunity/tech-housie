"use client";

import { getTicket } from "@/actions/game";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { LiveTicket } from "@/app/play/[gameId]/ticket/live-ticket";

type Props = {
  gameId: string;
  ticketId: string;
};

type TicketData = {
  id: string;
  displayId: string;
  numbers: { number: number }[];
  gameId: string;
};

export function TicketLoader({ gameId, ticketId }: Props) {
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTicket() {
      try {
        // 1. Check LocalStorage
        const saved = localStorage.getItem("th_tickets");
        if (saved) {
          const parsed = JSON.parse(saved);
          const gameTickets = parsed[gameId] || [];
          const found = gameTickets.find((t: any) => t.id === ticketId);

          if (found) {
            console.log("Loaded ticket from cache");
            setTicket(found);
            setLoading(false);
            return;
          }
        }

        // 2. Fetch from Server
        console.log("Fetching ticket from server...");
        const result = await getTicket(ticketId);

        if (result) {
            setTicket({
                id: result.id,
                displayId: result.displayId,
                numbers: result.numbers,
                gameId: result.gameId
            });

            // Update Cache
            const currentSaved = localStorage.getItem("th_tickets");
            const currentParsed = currentSaved ? JSON.parse(currentSaved) : {};
            if (!currentParsed[gameId]) {
                currentParsed[gameId] = [];
            }
            // Avoid duplicates
            if (!currentParsed[gameId].some((t: any) => t.id === result.id)) {
                currentParsed[gameId].push({
                    id: result.id,
                    displayId: result.displayId,
                    numbers: result.numbers,
                    gameId: result.gameId
                });
                localStorage.setItem("th_tickets", JSON.stringify(currentParsed));
            }
        } else {
            setError("Ticket not found");
        }
      } catch (e) {
        console.error(e);
        setError("Failed to load ticket");
      } finally {
        setLoading(false);
      }
    }

    loadTicket();
  }, [gameId, ticketId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground animate-pulse">Loading Ticket...</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-4 text-center">
        <div className="text-destructive text-5xl mb-4">😕</div>
        <h2 className="text-xl font-bold mb-2">Oops!</h2>
        <p className="text-muted-foreground">{error || "Ticket not found"}</p>
      </div>
    );
  }

  return <LiveTicket gameId={gameId} ticket={ticket} />;
}
