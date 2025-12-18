import { db } from "@/lib/db";
import { games, players } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";
import { redirect } from "next/navigation";
import { StartGameButton } from "./start-game-button";
import { RefreshButton } from "./refresh-button";

type Params = Promise<{ gameId: string }>;

export default async function LobbyPage({ params }: { params: Params }) {
  const { gameId } = await params;

  const game = await db.query.games.findFirst({
    where: eq(games.id, gameId),
  });

  if (!game) return <div>Game not found</div>;

  // Real-time player count would be better with polling or simpler:
  // Just show it static for now, host can refresh or we implement auto-refresh later if requested.
  // Actually, for a lobby screen, it usually stays open.
  // Let's add a meta refresh or client polling if needed, but for now static is safe MVP.
  // Better: Use a Client Component for the content that polls.
  // For now, let's keep it simple static.

  const playerCount = (await db.query.players.findMany({
      where: eq(players.gameId, gameId)
  })).length;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const joinUrl = `${appUrl}/play/${gameId}/join`;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center relative overflow-hidden">
        {/* Ambient Background */}
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-blue-600/20 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-purple-600/20 rounded-full blur-[150px] pointer-events-none" />

        <div className="z-10 w-full max-w-4xl text-center space-y-12">
            <div className="space-y-4">
                <h1 className="text-6xl md:text-8xl font-black tracking-tighter bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                    JOIN THE GAME
                </h1>
                <p className="text-2xl md:text-3xl text-zinc-400 font-light">
                    {game.name}
                </p>
            </div>

            <div className="flex flex-col items-center justify-center">
                <div className="bg-white p-6 rounded-3xl shadow-2xl shadow-blue-500/20">
                    <QRCodeSVG value={joinUrl} size={300} />
                </div>
                <div className="mt-8 space-y-4">
                    <div className="flex flex-col items-center">
                        <p className="text-zinc-500 text-sm uppercase tracking-widest mb-1">Game Code</p>
                        <p className="text-5xl font-mono font-bold text-white tracking-[0.2em]">
                            {game.code}
                        </p>
                    </div>

                    <div className="pt-4">
                        <p className="text-zinc-500 text-sm uppercase tracking-widest mb-1">Or visit</p>
                        <p className="text-xl font-mono bg-zinc-900/50 px-4 py-2 rounded-lg border border-zinc-800 inline-block text-zinc-300">
                            {joinUrl.replace(/^https?:\/\//, '')}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-center gap-4 bg-zinc-900/80 backdrop-blur px-8 py-4 rounded-full border border-zinc-800 w-fit mx-auto mb-8">
                <Users className="w-8 h-8 text-blue-500" />
                <span className="text-3xl font-bold">{playerCount}</span>
                <span className="text-xl text-zinc-400">Players Joined</span>
                <RefreshButton />
            </div>

            <div className="flex justify-center">
                <StartGameButton gameId={game.id} />
             </div>
        </div>

        <div className="absolute top-8 left-8">
            <Link href={`/host/game/${gameId}`}>
                <Button variant="ghost" className="text-zinc-500 hover:text-white">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Setup
                </Button>
            </Link>
        </div>

    </div>
  );
}
