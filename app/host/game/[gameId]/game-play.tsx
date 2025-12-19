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
  code: string;
  status: string;
  rangeStart: number;
  rangeEnd: number;
  ticketNumberCount: number;
};

type Props = {
  game: Game;
  questions: Question[];
  drawnNumbers: number[];
};

export function GamePlay({ game, questions, drawnNumbers }: Props) {
  const [isPending, startTransition] = useTransition();
  const [viewIndex, setViewIndex] = useState<number>(Math.max(0, drawnNumbers.length - 1));

  // Verification State
  const [verifyId, setVerifyId] = useState("");
  const [verifyResult, setVerifyResult] = useState<{ success: boolean; message: string } | null>(null);

  const [revealed, setRevealed] = useState<number[]>([]);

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

  const onReveal = () => {
      setRevealed([...revealed, viewedDrawnNumber]);
  };

  return (
    <div className="max-w-[1600px] mx-auto p-4 h-[calc(100vh-2rem)] flex flex-col gap-4">
        {/* Header / StatusBar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-card border rounded-lg p-4 shadow-sm shrink-0">
            <div>
                 <h2 className="text-xl font-bold flex items-center gap-2">
                    Game Code:
                    <span className="text-sm font-mono tracking-widest text-primary border border-primary/30 bg-primary/5 px-2 py-0.5 rounded ml-2">
                        {game.code}
                    </span>
                 </h2>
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
                        <Button size="lg" variant="outline" className="gap-2">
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

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
            {/* Main Game Stage - Left Column */}
            <div className="lg:col-span-3 flex flex-col min-h-0">
                {viewedDrawnNumber ? (
                    <Card className="border shadow-2xl relative overflow-hidden bg-gradient-to-b from-card to-muted/20 flex flex-col flex-1">
                         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                         <CardHeader className="pb-2 shrink-0">
                             <div className="flex justify-between items-center text-sm text-muted-foreground uppercase tracking-wider font-semibold">
                                 <span>Round {drawnNumbers.indexOf(viewedDrawnNumber) + 1}</span>
                                 <span>Total Drawn: {drawnNumbers.length}</span>
                             </div>
                         </CardHeader>

                         <CardContent className="flex-1 overflow-y-auto p-8 flex flex-col items-center justify-center gap-8 relative min-h-[400px]">
                             {/* Question Section - Always Viewable */}
                             {viewedQuestion ? (
                                 <div className="w-full max-w-4xl space-y-6 animate-in fade-in zoom-in-95 duration-500 mb-24">
                                      <div className="prose dark:prose-invert prose-lg md:prose-xl max-w-none text-center leading-relaxed [&_pre]:text-left">
                                           <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{viewedQuestion.content}</ReactMarkdown>
                                      </div>
                                 </div>
                             ) : (
                                 <div className="text-center space-y-4 animate-in fade-in zoom-in-95 duration-500 mb-24">
                                     <p className="text-xl text-muted-foreground">Standard Draw</p>
                                 </div>
                             )}

                             {/* Bottom Right Corner: Reveal Trigger / Revealed Number */}
                             <div className="absolute bottom-8 right-8 flex flex-col items-end gap-2">
                                 {revealed.includes(viewedDrawnNumber) ? (
                                    <div className="animate-in fade-in zoom-in-50 duration-500 text-8xl font-black">
                                       <span className="bg-clip-text text-transparent bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 drop-shadow-2xl">
                                           {viewedDrawnNumber}
                                       </span>
                                    </div>
                                 ) : (
                                     <Button
                                        size="lg"
                                        onClick={onReveal}
                                        className="font-bold shadow-lg bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 hover:from-pink-600 hover:via-red-600 hover:to-yellow-600 text-white border-0 animate-pulse"
                                     >
                                         Reveal Number
                                     </Button>
                                 )}
                             </div>
                         </CardContent>

                         <CardFooter className="justify-between border-t bg-muted/10 p-4 shrink-0 relative">
                             {/* Navigation Buttons */}
                             <div className="flex gap-2">
                                 <Button
                                    variant="ghost"
                                    disabled={viewIndex <= 0}
                                    onClick={() => setViewIndex(prev => prev - 1)}
                                 >
                                     Previous
                                 </Button>
                                 <Button
                                    variant="ghost"
                                    disabled={viewIndex >= drawnNumbers.length - 1}
                                    onClick={() => setViewIndex(prev => prev + 1)}
                                 >
                                     Next
                                 </Button>
                             </div>

                             <div className="flex items-center gap-4">
                                 <span className="text-sm font-mono text-muted-foreground">
                                     History: {viewIndex + 1} / {drawnNumbers.length}
                                 </span>
                             </div>
                         </CardFooter>
                    </Card>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full border-2 border-dashed rounded-lg bg-muted/5 min-h-[400px]">
                        <p className="text-2xl text-muted-foreground font-light">Ready to start?</p>
                        <p className="text-muted-foreground mt-2">Click "Draw Number" to begin the game.</p>
                    </div>
                )}
            </div>

            {/* Right Sidebar - Revealed Numbers */}
            <div className="lg:col-span-1 bg-card border rounded-lg shadow-sm flex flex-col overflow-hidden h-[600px] lg:h-auto">
                <div className="p-4 border-b bg-muted/30">
                    <h3 className="font-semibold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        Revealed Numbers
                    </h3>
                </div>
                <div className="p-4 overflow-y-auto flex-1">
                    <div className="grid grid-cols-5 gap-2">
                        {drawnNumbers.map((number, idx) => {
                             const show = revealed.includes(number);

                             if (!show) return null;

                             const isCurrent = idx === viewIndex;
                             return (
                                <button
                                    key={idx}
                                    onClick={() => setViewIndex(idx)}
                                    className={cn(
                                        "aspect-square flex items-center justify-center rounded-md text-sm font-bold transition-all",
                                        isCurrent
                                            ? "bg-primary text-primary-foreground shadow-md scale-110 ring-2 ring-offset-2 ring-primary"
                                            : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                                    )}
                                >
                                    {number}
                                </button>
                            );
                        })}
                    </div>
                    {drawnNumbers.length === 0 && (
                        <div className="text-center text-muted-foreground text-sm py-8">
                            No numbers drawn yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
}
