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
  const joinUrl = `${appUrl}/play/${game.id}/join`;

  const handleNumberSelect = (num: number) => {
      setSelectedNumber(num);
      setQuestionContent(questionMap.get(num)?.content || "");
  };

  const onStart = () => {
       startTransition(async () => {
          await startGame(game.id);
          // Redirect handled by server action
       });
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Col: Setup & Questions (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
            <Card className="border-primary/20 bg-muted/5">
                <CardHeader>
                    <CardTitle>1. Add Questions ({game.rangeStart}-{game.rangeEnd})</CardTitle>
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
                                         className="px-3 py-2 flex min-h-[150px] w-full rounded-md border border-input bg-background text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 font-mono"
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
                             <div className="bg-card p-4 rounded-lg border shadow-sm">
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

        {/* Right Col: Lobby & Start (1/3 width) */}
        <div className="space-y-6">
            <Card className="sticky top-6 border-2 border-dashed border-primary/30">
                <CardHeader>
                    <CardTitle>2. Lobby</CardTitle>
                    <CardDescription>Share this QR code with players.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                     <div className="bg-white p-4 rounded-xl shadow-sm">
                         <QRCodeSVG value={joinUrl} size={200} />
                     </div>
                     <div className="text-center w-full">
                         <p className="text-xs text-muted-foreground mb-1">Direct Link</p>
                         <code className="block w-full bg-muted p-2 rounded text-xs break-all select-all cursor-pointer hover:bg-muted/80 transition-colors">
                             {joinUrl}
                         </code>
                     </div>

                     <div className="w-full">
                         <Button  variant="outline" className="w-full mb-4" onClick={() => window.open(`/host/game/${game.id}/lobby`, '_blank')}>
                             <QrCode className="mr-2 h-4 w-4" /> Open Big Screen Lobby
                         </Button>
                     </div>

                     <div className="w-full pt-4 border-t">
                         <Button size="lg" className="w-full text-lg h-12 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all font-bold" onClick={onStart} disabled={isPending}>
                             {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                             Start Game
                         </Button>
                         <p className="text-center text-xs text-muted-foreground mt-3">
                             Once started, no new questions can be added.
                         </p>
                     </div>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
