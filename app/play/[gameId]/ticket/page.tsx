"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Ticket } from "lucide-react";

type Params = Promise<{ gameId: string }>;

export default function MyTicketsPage({ params }: { params: Params }) {
  const [gameId, setGameId] = useState<string>("");
  const [tickets, setTickets] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function init() {
        const { gameId } = await params;
        setGameId(gameId);

        const saved = localStorage.getItem("th_tickets");
        if (saved) {
            const parsed = JSON.parse(saved);
            const myTickets = parsed[gameId] || [];
            if (myTickets.length === 0) {
                router.replace(`/play/${gameId}/join`);
            } else {
                setTickets(myTickets);
            }
        } else {
            router.replace(`/play/${gameId}/join`);
        }
    }
    init();
  }, [params, router]);

  if (!gameId) return null;

  return (
    <div className="flex flex-col items-center min-h-screen p-4 max-w-md mx-auto">
       <div className="w-full text-center mb-6">
           <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">MY TICKETS</h1>
           <p className="text-muted-foreground">Select a ticket to play</p>
       </div>

       <div className="grid gap-4 w-full">
           {tickets.map((t, i) => (
               <Card
                key={t.id}
                className="hover:scale-105 transition-all cursor-pointer border-l-4 border-l-primary"
                onClick={() => router.push(`/play/${gameId}/ticket/${t.id}`)}
               >
                   <CardHeader className="flex flex-row items-center justify-between pb-2">
                       <CardTitle className="text-lg font-mono">#{t.displayId}</CardTitle>
                       <Ticket className="w-5 h-5 text-muted-foreground" />
                   </CardHeader>
                   <CardContent>
                       <div className="text-sm text-muted-foreground">
                            Ticket {i + 1}
                       </div>
                   </CardContent>
               </Card>
           ))}
       </div>

       <Button
        className="mt-8 w-full"
        variant="outline"
        onClick={() => router.push(`/play/${gameId}/join`)}
       >
           + Get Another Ticket
       </Button>
    </div>
  );
}
