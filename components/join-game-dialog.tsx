"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { joinGameByCode } from "@/actions/game";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function JoinGameDialog({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const result = await joinGameByCode(code);
      if (result.error) {
        setError(result.error);
      } else if (result.gameId) {
        router.push(`/play/${result.gameId}/join`);
      }
    } catch (err) {
      setError("Failed to join game. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md bg-zinc-900 border-zinc-800 text-white">
        <DialogHeader>
          <DialogTitle>Enter Game Code</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Enter the 6-digit code displayed on the host's screen.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleJoin} className="flex flex-col gap-4 py-4">
          <div className="grid w-full items-center gap-2">
            <Label htmlFor="code" className="text-zinc-300">
              Game Code
            </Label>
            <Input
              id="code"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="bg-black border-zinc-700 text-white placeholder:text-zinc-600 text-center text-2xl tracking-widest uppercase h-14"
              maxLength={6}
              disabled={isLoading}
            />
          </div>
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          <Button type="submit" size="lg" className="w-full bg-white text-black hover:bg-zinc-200" disabled={isLoading || code.length < 6}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Join Game"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
