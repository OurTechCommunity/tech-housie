"use client";

import { deleteGame } from "@/actions/game";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useTransition } from "react";

export function DeleteGameButton({ gameId }: { gameId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="destructive"
      size="icon"
      className="absolute top-4 right-4 z-20 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
      title="Delete Game"
      disabled={isPending}
      onClick={(e) => {
        e.preventDefault(); // Prevent Link navigation
        e.stopPropagation();
        if (confirm("Are you sure you want to delete this game? This cannot be undone.")) {
          startTransition(async () => {
             await deleteGame(gameId);
          });
        }
      }}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
