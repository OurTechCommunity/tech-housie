"use client";

import { joinGame } from "@/actions/game";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useActionState } from "react";
import { useParams } from "next/navigation";

export default function JoinGamePage() {
  const params = useParams();
  const gameId = params.gameId as string;

  const [state, formAction, isPending] = useActionState(async () => {
      // Wrapper to pass gameId if needed, but joinGame takes gameId.
      // Actually actions called from client take args if binded.
      // Or we can use hidden input.
      await joinGame(gameId);
  }, null);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Join Tech Housie</CardTitle>
          <CardDescription>Ready to play? Get your ticket now.</CardDescription>
        </CardHeader>
        <CardContent>
            <form action={formAction}>
                 <Button className="w-full" size="lg" disabled={isPending}>
                     {isPending ? "Generating Ticket..." : "Get My Ticket"}
                 </Button>
            </form>
        </CardContent>
      </Card>
    </div>
  );
}
