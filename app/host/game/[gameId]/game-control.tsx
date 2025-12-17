"use client";

import { addQuestion, drawNumber, startGame, verifyTicket } from "@/actions/game";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Loader2, Check, X } from "lucide-react";
import { useState, useTransition, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css"; // We need to import styles for highlight.js somewhere, likely layout, but here is fine for now or maybe better in layout. Assuming Next.js handles CSS imports in components.

type Question = {
  id: string;
  gameId: string;
  number: number;
  content: string;
};

type Game = {
  id: string;
  status: "waiting" | "active" | "completed";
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

export function GameControl({ game, questions, drawnNumbers, playerCount }: Props) {
  const [activeTab, setActiveTab] = useState<"questions" | "play" | "verify">("questions");
  const [isPending, startTransition] = useTransition();
  const [drawResult, setDrawResult] = useState<number | null>(null);

  // Verification State
  const [verifyId, setVerifyId] = useState("");
  const [verifyResult, setVerifyResult] = useState<{ success: boolean; message: string } | null>(null);

  // Question Form State
  const [selectedNumber, setSelectedNumber] = useState<number>(game.rangeStart);
  const [questionContent, setQuestionContent] = useState("");

  const drawnSet = new Set(drawnNumbers);
  const questionMap = new Map(questions.map(q => [q.number, q]));

  // Initialize content when number selected
  const handleNumberSelect = (num: number) => {
      setSelectedNumber(num);
      setQuestionContent(questionMap.get(num)?.content || "");
  };

  const currentQuestion = drawnNumbers.length > 0 ? questionMap.get(drawnNumbers[drawnNumbers.length - 1]) : null;
  const currentDrawnNumber = drawnNumbers.length > 0 ? drawnNumbers[drawnNumbers.length - 1] : null;

  // Derive current question from manual navigation or just show the LAST drawn one.
  // The requirement says: "Present Questions... Manual Next/Previous controls".
  // This implies we might want to review past questions.
  // BUT the flow says "Draw Random Question logic".
  // The host draws a number, then the question is shown.
  // So "Present Question" is mostly "Show the question for the drawn number".
  // If we want "Previous", it means looking at history.
  // I'll stick to showing `currentDrawnNumber`'s question by default.
  // But maybe add "Previous/Next" to cycle through *drawn* numbers history?
  // Let's implement simple View: Current Drawn.

  const [viewIndex, setViewIndex] = useState<number>(drawnNumbers.length - 1);

  // Auto-switch to latest drawn number
  useEffect(() => {
      // Only auto-switch if we were already looking at the last one or if it's a new draw
      // Actually simpler: Just always go to latest on change is standard behavior for "Draw Next"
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
          } else if (res?.number) {
              setDrawResult(res.number);
              // No need to setViewIndex here, useEffect handles it upon prop update
          }
      });
  };

  const onStart = () => {
       startTransition(async () => {
          await startGame(game.id);
          setActiveTab("play");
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
    <div className="space-y-6">
        <div className="flex bg-muted/50 p-1 rounded-lg w-fit">
            <button onClick={() => setActiveTab("questions")} className={cn("px-4 py-2 rounded-md text-sm font-medium transition-colors", activeTab === "questions" ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:bg-background/50")}>Questions</button>
            <button onClick={() => setActiveTab("play")} className={cn("px-4 py-2 rounded-md text-sm font-medium transition-colors", activeTab === "play" ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:bg-background/50")}>Play</button>
            <button onClick={() => setActiveTab("verify")} className={cn("px-4 py-2 rounded-md text-sm font-medium transition-colors", activeTab === "verify" ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:bg-background/50")}>Verify</button>
        </div>

        {activeTab === "questions" && (
            <div className="grid md:grid-cols-2 gap-6">
                <Card className="h-fit">
                    <CardHeader>
                        <CardTitle>Numbers ({game.rangeStart}-{game.rangeEnd})</CardTitle>
                        <CardDescription>Select a number to add/edit its question.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                             {Array.from({ length: game.rangeEnd - game.rangeStart + 1 }, (_, i) => game.rangeStart + i).map(num => (
                                 <button
                                    key={num}
                                    onClick={() => handleNumberSelect(num)}
                                    className={cn(
                                        "w-10 h-10 rounded-md flex items-center justify-center text-sm border transition-colors",
                                        selectedNumber === num ? "ring-2 ring-primary border-primary bg-primary/10" : "hover:border-primary/50",
                                        questionMap.has(num) ? "bg-green-500/10 border-green-500/50 text-green-700 dark:text-green-400" : "bg-muted text-muted-foreground"
                                    )}
                                 >
                                     {num}
                                 </button>
                             ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Edit Question for #{selectedNumber}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form action={async (formData) => {
                            await addQuestion(formData);
                            // Optimistic update could go here
                        }}>
                            <input type="hidden" name="gameId" value={game.id} />
                            <input type="hidden" name="number" value={selectedNumber} />
                            <div className="space-y-4">
                                <Label>Content (Markdown supported)</Label>
                                <textarea
                                    name="content"
                                    className="px-3 py-2 flex min-h-[200px] w-full rounded-md border border-input bg-background text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                    value={questionContent}
                                    onChange={(e) => setQuestionContent(e.target.value)}
                                    placeholder="Enter your question here... Use ``` for code blocks."
                                />
                                <Button type="submit" disabled={isPending}>Save Question</Button>
                            </div>
                        </form>
                        <div className="mt-6 border-t pt-4">
                            <Label>Preview</Label>
                            <div className="mt-2 prose dark:prose-invert max-w-none border p-4 rounded-md bg-muted/30 markdown">
                                <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{questionContent}</ReactMarkdown>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )}

        {activeTab === "play" && (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                         <h2 className="text-2xl font-bold">Game Status: {game.status.toUpperCase()}</h2>
                         <p className="text-muted-foreground">Players Joined: {playerCount}</p>
                    </div>
                    {game.status === "waiting" ? (
                        <Button size="lg" onClick={onStart}>Start Game</Button>
                    ) : (
                        <Button size="lg" onClick={onDraw} disabled={isPending}>
                            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Draw Next Question
                        </Button>
                    )}
                </div>

                {viewedDrawnNumber ? (
                    <Card className="border-2 border-primary/20">
                         <CardHeader>
                             <CardTitle className="text-lg flex justify-between">
                                 <span>Question for Drawing #{drawnNumbers.indexOf(viewedDrawnNumber) + 1}</span>
                                 <span className="text-muted-foreground text-sm">Number is hidden</span>
                             </CardTitle>
                         </CardHeader>
                         <CardContent className="min-h-[400px] flex items-center justify-center p-8 bg-card/50">
                             {viewedQuestion ? (
                                 <div className="prose dark:prose-invert text-2xl w-full max-w-4xl">
                                      <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{viewedQuestion.content}</ReactMarkdown>
                                 </div>
                             ) : (
                                 <div className="text-center text-muted-foreground">
                                     <p className="text-xl font-bold text-yellow-500">Number {viewedDrawnNumber} drawn!</p>
                                     <p>But no question content was found for this number.</p>
                                     <p className="text-sm">Please go to "Questions" tab and add content for {viewedDrawnNumber}.</p>
                                 </div>
                             )}
                         </CardContent>
                         <CardFooter className="justify-between">
                             <Button
                                variant="ghost"
                                disabled={viewIndex <= 0}
                                onClick={() => setViewIndex(prev => prev - 1)}
                             >
                                 Previous
                             </Button>
                             <div className="text-sm font-mono text-muted-foreground">
                                 {viewIndex + 1} / {drawnNumbers.length}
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
                    <div className="flex flex-col items-center justify-center p-20 border rounded-lg bg-muted/10">
                        <p className="text-xl text-muted-foreground">
                            {game.status === "waiting" ? "Start the game to draw questions." : "No question drawn yet."}
                        </p>
                    </div>
                )}
            </div>
        )}

        {activeTab === "verify" && (
            <Card>
                <CardHeader>
                    <CardTitle>Verify Ticket</CardTitle>
                    <CardDescription>Enter the 6-digit Ticket ID claimed by a player.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex gap-4">
                         <Input
                            placeholder="Enter Ticket ID (e.g. 123456)"
                            value={verifyId}
                            onChange={(e) => setVerifyId(e.target.value)}
                         />
                         <Button onClick={onVerify} disabled={isPending || !verifyId}>Verify</Button>
                     </div>

                     {verifyResult && (
                         <div className={cn("p-4 rounded-md flex items-start gap-3", verifyResult.success ? "bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20")}>
                             {verifyResult.success ? <Check className="w-5 h-5 shrink-0" /> : <X className="w-5 h-5 shrink-0" />}
                             <p className="font-medium">{verifyResult.message}</p>
                         </div>
                     )}
                </CardContent>
            </Card>
        )}
    </div>
  );
}
