"use client";

import { startGame } from "@/actions/game";
import { Button } from "@/components/ui/button";
import { Loader2, Play } from "lucide-react";
import { useTransition } from "react";

export function StartGameButton({ gameId }: { gameId: string }) {
  const [isPending, startTransition] = useTransition();

  const handleStart = () => {
    startTransition(async () => {
      await startGame(gameId);
    });
  };

  return (
    <Button
      size="lg"
      className="text-lg h-14 px-8 font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
      onClick={handleStart}
      disabled={isPending}
    >
      {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Play className="mr-2 h-5 w-5" />}
      Start Game Now
    </Button>
  );
}
