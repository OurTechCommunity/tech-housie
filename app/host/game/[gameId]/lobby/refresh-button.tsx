"use client";

import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";

export function RefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="icon"
      className={cn("rounded-full border-zinc-700 bg-zinc-900/50 hover:bg-zinc-800 hover:text-white", isPending && "animate-spin")}
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
      disabled={isPending}
    >
      <RefreshCw className="h-4 w-4" />
      <span className="sr-only">Refresh Player Count</span>
    </Button>
  );
}
