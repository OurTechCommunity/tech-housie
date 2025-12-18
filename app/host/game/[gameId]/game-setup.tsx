"use client";

import { addQuestion, startGame } from "@/actions/game";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Loader2, QrCode } from "lucide-react";
import { useState, useTransition } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import { QRCodeSVG } from "qrcode.react";
import "highlight.js/styles/github-dark.css";

type Question = {
  id: string;
  gameId: string;
  number: number;
  content: string;
};

type Game = {
  id: string;
  name: string;
  status: string;
  rangeStart: number;
  rangeEnd: number;
};

type Props = {
  game: Game;
  questions: Question[];
  appUrl: string;
};

export function GameSetup({ game, questions, appUrl }: Props) {
  const [isPending, startTransition] = useTransition();
  const [selectedNumber, setSelectedNumber] = useState<number>(game.rangeStart);
  const [questionContent, setQuestionContent] = useState("");

  const questionMap = new Map(questions.map(q => [q.number, q]));

  const handleNumberSelect = (num: number) => {
      setSelectedNumber(num);
      setQuestionContent(questionMap.get(num)?.content || "");
  };

  const onProceedToLobby = () => {
       window.open(`/host/game/${game.id}/lobby`, '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-card p-6 rounded-lg border border-primary/20 shadow-lg">
             <div>
                <h2 className="text-xl font-bold">Game Setup: {game.name}</h2>
                <p className="text-muted-foreground text-sm">Add questions to your Housie numbers</p>
             </div>
             <a href={`/host/game/${game.id}/lobby`} className="">
                <Button size="lg" className="h-12 px-6">
                    <QrCode className="mr-2 h-4 w-4" /> Proceed to Lobby
                </Button>
             </a>
        </div>

        <Card className="border-primary/20 bg-muted/5">
            <CardHeader>
                <CardTitle>Add Questions ({game.rangeStart}-{game.rangeEnd})</CardTitle>
                <CardDescription>Click a number to assign a question to it.</CardDescription>
            </CardHeader>
            <CardContent>
                    {/* Number Grid */}
                    <div className="flex flex-wrap gap-2 mb-6">
                        {Array.from({ length: game.rangeEnd - game.rangeStart + 1 }, (_, i) => game.rangeStart + i).map(num => (
                            <button
                                key={num}
                                onClick={() => handleNumberSelect(num)}
                                className={cn(
                                    "w-10 h-10 rounded-md flex items-center justify-center text-sm border transition-all hover:scale-105 active:scale-95",
                                    selectedNumber === num ? "ring-2 ring-primary border-primary bg-primary text-primary-foreground shadow-lg" : "bg-card hover:border-primary/50",
                                    questionMap.has(num) && selectedNumber !== num ? "bg-green-500/10 border-green-500/50 text-green-700 dark:text-green-400" : ""
                                )}
                            >
                                {num}
                            </button>
                        ))}
                    </div>

                    {/* Editor */}
                    <div className="grid gap-6 border-t pt-6">
                        <div>
                            <Label className="mb-2 block">Question for Number <span className="text-primary font-bold">#{selectedNumber}</span></Label>
                            <form action={async (formData) => {
                                await addQuestion(formData);
                            }}>
                                <input type="hidden" name="gameId" value={game.id} />
                                <input type="hidden" name="number" value={selectedNumber} />
                                <div className="gap-4 flex flex-col">
                                    <textarea
                                        name="content"
                                        className="px-3 py-2 flex min-h-[150px] w-full rounded-md border border-input bg-background/50 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                                        value={questionContent}
                                        onChange={(e) => setQuestionContent(e.target.value)}
                                        placeholder="Enter question markdown here..."
                                    />
                                    <Button type="submit" disabled={isPending} className="self-end">Save Question</Button>
                                </div>
                            </form>
                        </div>

                        {/* Preview */}
                        {questionContent && (
                            <div className="bg-card/50 p-4 rounded-lg border shadow-sm">
                                <Label className="text-muted-foreground text-xs uppercase tracking-wider mb-2 block">Preview</Label>
                                <div className="prose dark:prose-invert max-w-none text-sm">
                                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{questionContent}</ReactMarkdown>
                                </div>
                            </div>
                        )}
                    </div>
            </CardContent>
        </Card>
    </div>
  );
}
