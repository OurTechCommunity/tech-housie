import { db } from "@/lib/db";
import { games, questions, drawnNumbers, players } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { GamePlay } from "../game-play";
import { redirect } from "next/navigation";

type Params = Promise<{ gameId: string }>;

export default async function PlayPage({ params }: { params: Params }) {
  const { gameId } = await params;

  // Fetch Game
  const game = await db.query.games.findFirst({
    where: eq(games.id, gameId),
  });

  if (!game) {
      return <div>Game not found</div>;
  }

  // Redirect if waiting (User tried to jump here without starting)
  if (game.status === "waiting") {
      redirect(`/host/game/${gameId}`);
  }

  // Fetch Questions
  const allQuestions = await db.query.questions.findMany({
    where: eq(questions.gameId, gameId),
  });

  // Fetch Drawn Numbers
  // Order by drawnAt or insertion order (using ID if sequential, or a timestamp)
  const drawn = await db.query.drawnNumbers.findMany({
      where: eq(drawnNumbers.gameId, gameId),
      orderBy: [asc(drawnNumbers.drawnAt)]
  });

  // Fetch Player Count
  const playerList = await db.query.players.findMany({
      where: eq(players.gameId, gameId)
  });

  return (
    <div className="min-h-screen bg-background">
      <GamePlay
        game={game as any}
        questions={allQuestions as any}
        drawnNumbers={drawn.map(d => d.number)}
        playerCount={playerList.length}
      />
    </div>
  );
}
