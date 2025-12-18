"use client";

import { joinGame } from "@/actions/game";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useActionState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function JoinGamePage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.gameId as string;

  // Check for existing tickets on mount
  useEffect(() => {
    const saved = localStorage.getItem("th_tickets");
    if (saved) {
      const parsed = JSON.parse(saved);
      const gameTickets = parsed[gameId] || [];

      if (gameTickets.length === 1) {
        router.push(`/play/${gameId}/ticket/${gameTickets[0].id}`);
      } else if (gameTickets.length > 1) {
        router.push(`/play/${gameId}/ticket`);
      }
    }
  }, [gameId, router]);

  const [state, formAction, isPending] = useActionState(async (_: any, formData: FormData) => {
      const result = await joinGame(gameId);

      if (result.success && result.ticket) {
          // Save to LocalStorage
          const saved = localStorage.getItem("th_tickets");
          const parsed = saved ? JSON.parse(saved) : {};

          if (!parsed[gameId]) {
              parsed[gameId] = [];
          }

          parsed[gameId].push(result.ticket);
          localStorage.setItem("th_tickets", JSON.stringify(parsed));

          // Initialise marks for this ticket
          const savedMarks = localStorage.getItem("th_marks");
          const parsedMarks = savedMarks ? JSON.parse(savedMarks) : {};
          if (!parsedMarks[result.ticket.id]) {
              parsedMarks[result.ticket.id] = [];
              localStorage.setItem("th_marks", JSON.stringify(parsedMarks));
          }

          // Redirect
          router.push(`/play/${gameId}/ticket/${result.ticket.id}`);
      }

      return result;
  }, null);

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Join Tech Housie</CardTitle>
          <CardDescription>Ready to play? Get your ticket now.</CardDescription>
        </CardHeader>
        <CardContent>
            <form action={formAction}>
                 <Button className="w-full" size="lg" disabled={isPending}>
                     {isPending ? (
                         <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generating Ticket...
                         </>
                     ) : "Get My Ticket"}
                 </Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
