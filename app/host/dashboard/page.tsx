import { getGames } from "@/actions/game";
import { Button } from "@/components/ui/button";
import { CreateGameForm } from "./create-game-form"; // Import the client component
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { logout } from "@/actions/auth"; // Import logout action
import { DeleteGameButton } from "./delete-game-button"; // Import Delete Button

export default async function HostDashboardPage() {
  const games = await getGames();

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Host Dashboard</h1>
        <div className="flex gap-4">
            <form action={logout}>
                <Button variant="outline">Logout</Button>
            </form>
        </div>
      </div>

      <div className="grid gap-4 mb-8">
        <CreateGameForm />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {games.map((game) => (
            <Link key={game.id} href={`/host/game/${game.id}`} className="block relative group">
                <DeleteGameButton gameId={game.id} />
                <Card className="hover:scale-105 transition-all cursor-pointer border-l-4 border-l-primary shadow-lg bg-card/50 backdrop-blur">
                    <CardHeader>
                        <CardTitle className="text-xl text-primary">{game.name}</CardTitle>
                        <CardDescription>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                game.status === 'active' ? 'bg-green-500/10 text-green-500' :
                                game.status === 'completed' ? 'bg-blue-500/10 text-blue-500' :
                                'bg-yellow-500/10 text-yellow-500'
                            }`}>
                                {game.status.toUpperCase()}
                            </span>
                            <span className="ml-2">ID: {game.id.slice(0, 8)}</span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex justify-between text-sm">
                            <div className="flex flex-col">
                                <span className="text-muted-foreground">Range</span>
                                <span className="font-mono">{game.rangeStart}-{game.rangeEnd}</span>
                            </div>
                            <div className="flex flex-col text-right">
                                <span className="text-muted-foreground">Ticket Size</span>
                                <span className="font-mono">{game.ticketNumberCount}</span>
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-4 text-right">
                            {new Date(game.createdAt).toLocaleDateString()}
                        </p>
                    </CardContent>
                </Card>
            </Link>
        ))}
        {games.length === 0 && (
             <div className="col-span-full flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-lg bg-muted/20">
                 <p className="text-lg text-muted-foreground mb-2">No games created yet</p>
                 <p className="text-sm text-muted-foreground">Click the button above to start your first game.</p>
             </div>
        )}
      </div>
    </div>
  );
}
