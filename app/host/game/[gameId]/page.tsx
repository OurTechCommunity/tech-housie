import { getGames } from "@/actions/game";
import { db } from "@/lib/db";
import { games, questions, drawnNumbers, players } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { GameSetup } from "./game-setup";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

type Params = Promise<{ gameId: string }>;

export default async function HostGamePage({ params }: { params: Params }) {
  const { gameId } = await params;

  // Fetch Game
  const game = await db.query.games.findFirst({
    where: eq(games.id, gameId),
  });

  if (!game) {
      return <div>Game not found</div>;
  }

  // If game is already active/completed, redirect to play page
  if (game.status === "active" || game.status === "completed") {
      redirect(`/host/game/${gameId}/play`);
  }

  // Fetch Questions
  const allQuestions = await db.query.questions.findMany({
    where: eq(questions.gameId, gameId),
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex items-center gap-4">
              <Link href="/host/dashboard">
                  <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
              </Link>
              <div>
                  <h1 className="text-3xl font-bold tracking-tight">{game.name}</h1>
                  <p className="text-muted-foreground">Setup & Lobby</p>
              </div>
          </div>

          <GameSetup game={game as any} questions={allQuestions as any} appUrl={appUrl} />
      </div>

    </div>
  );
}
