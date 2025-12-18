"use client";

import { useState, useEffect } from "react";
// Removed polling hook
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, PartyPopper } from "lucide-react";
import confetti from "canvas-confetti";

type Props = {
  gameId: string;
  ticket: {
    id: string; // Added id
    displayId: string;
    numbers: { number: number }[];
  };
};

export function LiveTicket({ gameId, ticket }: Props) {
  // Initialize marked numbers from localStorage
  const [markedNumbers, setMarkedNumbers] = useState<Set<number>>(() => {
    if (typeof window === 'undefined') return new Set();
    const saved = localStorage.getItem("th_marks");
    if (saved) {
      const parsed = JSON.parse(saved);
      return new Set(parsed[ticket.id] || []);
    }
    return new Set();
  });

  // Sort numbers once
  const numbers = ticket.numbers.map(n => n.number).sort((a, b) => a - b);

  // Winner logic is now purely local: If user says they have it, they have it visually.
  // Validation happens via Host.
  const allMarked = numbers.every(n => markedNumbers.has(n));

  const toggleNumber = (num: number) => {
      const newMarked = new Set(markedNumbers);
      if (newMarked.has(num)) {
          newMarked.delete(num);
      } else {
          newMarked.add(num);
          // Always trigger mini celebration on check
          confetti({
              particleCount: 30,
              spread: 50,
              origin: { y: 0.6 },
              colors: ['#4ade80', '#22c55e'] // Greens
          });
      }
      setMarkedNumbers(newMarked);

      // Save to LocalStorage
      const saved = localStorage.getItem("th_marks");
      const parsed = saved ? JSON.parse(saved) : {};
      parsed[ticket.id] = Array.from(newMarked);
      localStorage.setItem("th_marks", JSON.stringify(parsed));
  };

  // Full House Confetti (Client-side trigger when all marked)
  useEffect(() => {
     if (allMarked) {
         confetti({
             particleCount: 150,
             spread: 90,
             origin: { y: 0.6 }
         });
     }
  }, [allMarked]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-background to-muted/20 p-4">
      <Card className={cn("w-full max-w-md border-0 shadow-2xl overflow-hidden bg-card transition-all duration-500", allMarked ? "ring-4 ring-green-500 shadow-green-500/50 scale-105" : "")}>
        <div className={cn("h-2 bg-gradient-to-r", allMarked ? "from-green-400 via-green-500 to-emerald-600" : "from-blue-500 via-purple-500 to-pink-500")} />
        <CardHeader className="text-center border-b bg-muted/30 pb-6">
          <CardTitle className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center gap-2">
            {allMarked ? <><PartyPopper className="text-green-500 w-8 h-8" /> HOUSIE? </> : "TICKET"}
          </CardTitle>
          <CardDescription className="text-xl font-mono mt-2 bg-background/50 inline-block px-3 py-1 rounded border shadow-sm">
            #{ticket.displayId}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 bg-background">
             <div className="grid grid-cols-3 gap-4">
                 {numbers.map((num) => {
                     const isMarked = markedNumbers.has(num);

                     return (
                         <div
                            key={num}
                            onClick={() => toggleNumber(num)}
                            className={cn(
                                "aspect-square flex items-center justify-center rounded-xl text-3xl font-black border shadow-sm transition-all duration-300 cursor-pointer select-none relative overflow-hidden group hover:scale-105 active:scale-95",
                                isMarked
                                    ? "bg-green-500 text-white border-green-600 shadow-md"
                                    : "bg-secondary/30 text-foreground border-primary/10 hover:border-primary/50"
                            )}
                         >
                             {isMarked && (
                                 <div className="absolute inset-0 bg-green-600/20" />
                             )}
                             <span className="relative z-10 flex items-center gap-1">
                                 {num}
                                 {isMarked && <CheckCircle2 className="w-4 h-4 text-white/80 absolute -top-2 -right-3" />}
                             </span>
                         </div>
                     );
                 })}
             </div>
             <p className={cn("text-center mt-8 text-sm italic border-t pt-6 transition-colors", allMarked ? "text-green-600 font-bold" : "text-muted-foreground")}>
                 {allMarked
                    ? "Full House? Ask Host to verify!"
                    : "Tap number to mark it."
                 }
             </p>
        </CardContent>
        <div className={cn("h-2 bg-gradient-to-r", allMarked ? "from-green-400 via-green-500 to-emerald-600" : "from-pink-500 via-purple-500 to-blue-500")} />
      </Card>
    </div>
  );
}
