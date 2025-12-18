import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { JoinGameDialog } from "@/components/join-game-dialog";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-transparent text-foreground relative overflow-hidden">
      {/* Background Gradients removed (moved to layout) */}

      <main className="flex flex-col items-center text-center z-10 px-4">
        <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-sm text-zinc-400 backdrop-blur-xl mb-6">
          <Sparkles className="mr-2 h-4 w-4 text-yellow-500" />
          <span className="text-sm">The Classic Game. Re-engineered.</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-gradient-to-br from-white via-white to-zinc-500 bg-clip-text text-transparent mb-6 pb-2">
          Technical Housie
        </h1>

        <p className="max-w-xl text-lg text-zinc-400 mb-10 leading-relaxed">
          Experience the thrill of Housie with a technical twist.
          Host customizable games, challenge players with coding questions,
          and verify winners instantly.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm sm:max-w-none justify-center">
            {/* Host Action */}
            <Link href="/host/login">
                <Button size="lg" className="w-full sm:w-auto text-base h-12 px-8 bg-white text-black hover:bg-zinc-200">
                    Host a Game <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </Link>

            {/* Player Action */}
            {/* Since players usually join via link, we can just have a placeholder or a 'Join via Code' if we had that feature.
                For now, we can link to a generic join or explain it.
                Actually, let's just assume they might have a code or link.
                But wait, I don't have a generic '/join' page.
                Players join strictly via /play/[gameId]/join.
                So maybe just "How to Play?" or nothing.

                Actually, let's keep it focused on the Host for the landing,
                or maybe a "Join with Code" that redirects if I implement it.

                Let's stick to "Host Game" and maybe a secondary "Login" if needed.
                Or... "I'm a Player"? -> "Scan your Host's QR Code"
             */}
             <div className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-lg blur opacity-50 group-hover:opacity-100 transition duration-200"></div>

                <JoinGameDialog>
                    <Button size="lg" variant="outline" className="relative w-full sm:w-auto text-base h-12 px-8 border-zinc-800 bg-black text-white hover:bg-zinc-900">
                      I'm a Player
                    </Button>
                </JoinGameDialog>
             </div>
        </div>

        <p className="mt-6 text-sm text-zinc-500">
            Players join by scanning the QR code shared by the host.
        </p>
      </main>

      <footer className="absolute bottom-8 text-sm text-zinc-600">
        Built for tech events. Powered by Next.js & Shadcn.
      </footer>
    </div>
  );
}
