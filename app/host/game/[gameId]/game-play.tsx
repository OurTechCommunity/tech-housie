"use client";

import { drawNumber, verifyTicket, resetGame } from "@/actions/game";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Loader2, Check, X, ShieldCheck } from "lucide-react";
import { useState, useTransition, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

type Question = {
  id: string;
  gameId: string;
  number: number;
  content: string;
};

type Game = {
  id: string;
  status: string;
  rangeStart: number;
  rangeEnd: number;
  ticketNumberCount: number;
};

type Props = {
  game: Game;
  questions: Question[];
  drawnNumbers: number[];
  playerCount: number;
};

export function GamePlay({ game, questions, drawnNumbers, playerCount }: Props) {
  const [isPending, startTransition] = useTransition();
  const [viewIndex, setViewIndex] = useState<number>(Math.max(0, drawnNumbers.length - 1));

  // Verification State
  const [verifyId, setVerifyId] = useState("");
  const [verifyResult, setVerifyResult] = useState<{ success: boolean; message: string } | null>(null);

  const questionMap = new Map(questions.map(q => [q.number, q]));

  // Auto-switch to latest drawn number
  useEffect(() => {
    if (drawnNumbers.length > 0) {
      setViewIndex(drawnNumbers.length - 1);
    }
  }, [drawnNumbers.length]);

  const viewedDrawnNumber = drawnNumbers[viewIndex];
  const viewedQuestion = viewedDrawnNumber ? questionMap.get(viewedDrawnNumber) : null;

  const onDraw = () => {
      startTransition(async () => {
          const res = await drawNumber(game.id);
          if (res?.error) {
              alert(res.error);
          }
      });
  };

  const onVerify = () => {
      startTransition(async () => {
          const res = await verifyTicket(game.id, verifyId);
          if (res) {
              setVerifyResult(res as any);
          }
      });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4">
        {/* Header / StatusBar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-card border rounded-lg p-4 shadow-sm">
            <div>
                 <h2 className="text-xl font-bold flex items-center gap-2">
                    {game.status === 'completed' ? 'Game Over' : 'Game Active'}
                    <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-1 rounded-full">
                        {game.id.slice(0, 8)}
                    </span>
                 </h2>
                 <p className="text-sm text-muted-foreground">Players Joined: {playerCount}</p>
                 <Button
                    variant="link"
                    className="text-red-500 p-0 h-auto text-xs mt-1"
                    onClick={() => {
                        if (confirm("Are you sure you want to reset the game? This will clear all drawn numbers and return to setup.")) {
                            startTransition(async () => {
                                await resetGame(game.id);
                            });
                        }
                    }}
                 >
                    Reset Game
                 </Button>
            </div>

            <div className="flex gap-3">
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="gap-2">
                             <ShieldCheck className="w-4 h-4" /> Verify Ticket
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Verify Ticket Claim</DialogTitle>
                            <DialogDescription>
                                Enter the 6-digit Ticket ID to verify if it's a winning ticket.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                            <div className="flex gap-4">
                                <Input
                                    placeholder="Ticket ID (e.g. 123456)"
                                    value={verifyId}
                                    onChange={(e) => {
                                        setVerifyId(e.target.value);
                                        setVerifyResult(null); // Clear previous result
                                    }}
                                />
                                <Button onClick={onVerify} disabled={isPending || !verifyId}>
                                    {isPending ? <Loader2 className="animate-spin" /> : "Check"}
                                </Button>
                            </div>
                            {verifyResult && (
                                <div className={cn("p-4 rounded-md flex items-start gap-3 transition-all", verifyResult.success ? "bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20")}>
                                    {verifyResult.success ? <Check className="w-5 h-5 shrink-0 mt-0.5" /> : <X className="w-5 h-5 shrink-0 mt-0.5" />}
                                    <p className="font-medium text-sm">{verifyResult.message}</p>
                                </div>
                            )}
                        </div>
                    </DialogContent>
                 </Dialog>

                 {game.status !== 'completed' && (
                     <Button size="lg" onClick={onDraw} disabled={isPending} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg">
                         {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                         Draw Number
                     </Button>
                 )}
            </div>
        </div>

        {/* Main Game Stage */}
        <div className="min-h-[500px]">
            {viewedDrawnNumber ? (
                <Card className="border shadow-2xl relative overflow-hidden bg-gradient-to-b from-card to-muted/20">
                     <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                     <CardHeader className="pb-2">
                         <div className="flex justify-between items-center text-sm text-muted-foreground uppercase tracking-wider font-semibold">
                             <span>Round {drawnNumbers.indexOf(viewedDrawnNumber) + 1}</span>
                             <span>Total Drawn: {drawnNumbers.length}</span>
                         </div>
                     </CardHeader>
                     <CardContent className="min-h-[400px] flex items-center justify-center p-8 lg:p-12">
                         {viewedQuestion ? (
                             <div className="w-full max-w-4xl space-y-6 animate-in fade-in zoom-in-95 duration-300">
                                  <div className="prose dark:prose-invert prose-lg md:prose-xl lg:prose-2xl max-w-none text-center leading-relaxed">
                                       <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{viewedQuestion.content}</ReactMarkdown>
                                  </div>
                             </div>
                         ) : (
                             <div className="text-center space-y-4 animate-pulse">
                                 <h3 className="text-4xl font-black text-yellow-500/80">Wait...</h3>
                                 <p className="text-xl text-muted-foreground">Number {viewedDrawnNumber} was drawn, but has no question!</p>
                             </div>
                         )}
                     </CardContent>
                     <CardFooter className="justify-between border-t bg-muted/10 p-4">
                         <Button
                            variant="ghost"
                            disabled={viewIndex <= 0}
                            onClick={() => setViewIndex(prev => prev - 1)}
                         >
                             Previous
                         </Button>
                         <div className="flex gap-1">
                             {/* Mini ticks for history visualization could go here */}
                             <span className="text-sm font-mono text-muted-foreground">
                                 History: {viewIndex + 1} / {drawnNumbers.length}
                             </span>
                         </div>
                         <Button
                            variant="ghost"
                            disabled={viewIndex >= drawnNumbers.length - 1}
                            onClick={() => setViewIndex(prev => prev + 1)}
                         >
                             Next
                         </Button>
                     </CardFooter>
                </Card>
            ) : (
                <div className="flex flex-col items-center justify-center h-[500px] border-2 border-dashed rounded-lg bg-muted/5">
                    <p className="text-2xl text-muted-foreground font-light">Ready to start?</p>
                    <p className="text-muted-foreground mt-2">Click "Draw Number" to begin the game.</p>
                </div>
            )}
        </div>
    </div>
  );
}
