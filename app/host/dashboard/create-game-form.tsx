"use client";

import { createGame } from "@/actions/game";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionState, useEffect, useState } from "react";

const initialState = {
  error: null as string | null,
};

export function CreateGameForm() {
  const [state, formAction, isPending] = useActionState(async (_prev: any, formData: FormData) => {
      // Wrapper to handle types if needed, creates game
      return await createGame(formData);
  }, initialState);

  const [open, setOpen] = useState(false);

  useEffect(() => {
    // If we have no error and we are not pending, maybe we closed?
    // Actually server action redirects on success so this component will unmount/remount on new page.
    // If error, it stays here.
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-fit">Create New Game</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Game</DialogTitle>
          <DialogDescription>
            Setup the range and tickets for the new game.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <div className="grid gap-4 py-4">
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                name="name"
                defaultValue="My Tech Housie"
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rangeStart" className="text-right">
                Start
              </Label>
              <Input
                id="rangeStart"
                name="rangeStart"
                type="number"
                defaultValue="1"
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rangeEnd" className="text-right">
                End
              </Label>
              <Input
                id="rangeEnd"
                name="rangeEnd"
                type="number"
                defaultValue="25"
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="ticketCount" className="text-right">
                Count
              </Label>
              <Input
                id="ticketCount"
                name="ticketCount"
                type="number"
                defaultValue="5"
                className="col-span-3"
                required
              />
            </div>
            {state?.error && (
                <div className="col-span-4 text-red-500 text-sm text-center">{state.error}</div>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>{isPending ? "Creating..." : "Create Game"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
