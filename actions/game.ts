"use server";

import { db } from "@/lib/db";
import { games } from "@/lib/db/schema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { cookies } from "next/headers";

export async function createGame(formData: FormData) {
  const name = formData.get("name") as string;
  const rangeStart = parseInt(formData.get("rangeStart") as string);
  const rangeEnd = parseInt(formData.get("rangeEnd") as string);
  const ticketCount = parseInt(formData.get("ticketCount") as string);

  // Validation
  if (rangeEnd <= rangeStart) {
    return { error: "End range must be greater than start range" };
  }

  if (ticketCount > (rangeEnd - rangeStart + 1)) {
      return { error: "Ticket count cannot be greater than the range size" };
  }

  // Create Game
  const code = Math.floor(100000 + Math.random() * 900000).toString();

  const [game] = await db.insert(games).values({
    name,
    rangeStart,
    rangeEnd,
    ticketNumberCount: ticketCount,
    code,
    status: "waiting",
  }).returning();

  revalidatePath("/host/dashboard");
  redirect(`/host/game/${game.id}`);
}

export async function getGames() {
  return await db.query.games.findMany({
    orderBy: [desc(games.createdAt)],
  });
}

import { questions, drawnNumbers, tickets, ticketNumbers, players } from "@/lib/db/schema";
import { eq, and, notInArray, sql } from "drizzle-orm";

export async function addQuestion(formData: FormData) {
  const gameId = formData.get("gameId") as string;
  const number = parseInt(formData.get("number") as string);
  const content = formData.get("content") as string;

  // Check if number is within range
  const game = await db.query.games.findFirst({ where: eq(games.id, gameId) });
  if (!game) return { error: "Game not found" };
  if (number < game.rangeStart || number > game.rangeEnd) return { error: "Number out of range" };

  // Check if question exists (upsert logic or just insert)
  // Drizzle upsert: .onConflictDoUpdate
  await db.insert(questions).values({
    gameId,
    number,
    content,
  }).onConflictDoUpdate({
    target: [questions.gameId, questions.number],
    set: { content },
  });

  revalidatePath(`/host/game/${gameId}`);
}

export async function startGame(gameId: string) {
    const game = await db.query.games.findFirst({ where: eq(games.id, gameId) });
    if (!game) return { error: "Game not found" };

    // Create a shuffled queue of all numbers in the range
    const rangeSize = game.rangeEnd - game.rangeStart + 1;
    const allNumbers = Array.from({ length: rangeSize }, (_, i) => game.rangeStart + i);

    // Fisher-Yates shuffle
    for (let i = allNumbers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allNumbers[i], allNumbers[j]] = [allNumbers[j], allNumbers[i]];
    }

    await db.update(games).set({
        status: "active",
        drawSequence: allNumbers
    }).where(eq(games.id, gameId));

    redirect(`/host/game/${gameId}/play`);
}

export async function drawNumber(gameId: string) {
    const game = await db.query.games.findFirst({ where: eq(games.id, gameId) });
    if (!game) return { error: "Game not found" };

    // Use the pre-generated drawSequence
    const queue = game.drawSequence || [];

    // Filter out already drawn numbers to be safe (though queue should handle order)
    // Actually, we should just take the NEXT one from the queue that ISN'T in drawnNumbers.
    // Or simpler: The queue IS the order. We just need to find the first number in the queue that hasn't been drawn yet.

    const drawn = await db.query.drawnNumbers.findMany({ where: eq(drawnNumbers.gameId, gameId) });
    const drawnSet = new Set(drawn.map(d => d.number));

    const nextNumber = queue.find(num => !drawnSet.has(num));

    if (nextNumber === undefined) return { error: "All numbers drawn" };

    await db.insert(drawnNumbers).values({
        gameId,
        number: nextNumber,
    });

    revalidatePath(`/host/game/${gameId}`);
    return { number: nextNumber };
}

export async function verifyTicket(gameId: string, displayId: string) {
    // 1. Get ticket
    const ticket = await db.query.tickets.findFirst({
        where: and(eq(tickets.gameId, gameId), eq(tickets.displayId, displayId)),
        with: {
            numbers: true
        }
    });

    if (!ticket) return { error: "Ticket not found" };

    // 2. Get drawn numbers
    const drawn = await db.query.drawnNumbers.findMany({ where: eq(drawnNumbers.gameId, gameId) });
    const drawnSet = new Set(drawn.map(d => d.number));

    // 3. Check if all ticket numbers are in drawn set
    const allDrawn = ticket.numbers.every(tn => drawnSet.has(tn.number));

    // Also check if it's a full housie (usually all numbers on ticket)
    // Assuming "Full Housie" means checking all numbers on the ticket.

    if (allDrawn) {
        return { success: true, message: `Housie Verified! Ticket ${displayId} is a WINNER!` };
    } else {
        const remaining = ticket.numbers.filter(tn => !drawnSet.has(tn.number)).map(tn => tn.number);
        return { success: false, message: `Not a Housie. Missing numbers: ${remaining.join(", ")}` };
    }
}

export async function joinGame(gameId: string) {
    const game = await db.query.games.findFirst({ where: eq(games.id, gameId) });
    if (!game) return { error: "Game not found" };

    // Create Player
    // For PoC, simple anonymous player
    const [player] = await db.insert(players).values({
        gameId,
        name: `Player ${Math.floor(Math.random() * 1000)}`,
    }).returning();

    // Generate Ticket Numbers
    // Range: game.rangeStart to game.rangeEnd
    // Count: game.ticketNumberCount
    const rangeSize = game.rangeEnd - game.rangeStart + 1;
    const count = game.ticketNumberCount;

    // Fisher-Yates shuffle for random unique numbers
    const allNumbers = Array.from({ length: rangeSize }, (_, i) => game.rangeStart + i);
    for (let i = allNumbers.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allNumbers[i], allNumbers[j]] = [allNumbers[j], allNumbers[i]];
    }
    const selectedNumbers = allNumbers.slice(0, count).sort((a, b) => a - b);

    // Create Ticket
    const displayId = Math.floor(100000 + Math.random() * 900000).toString();
    const [ticket] = await db.insert(tickets).values({
        gameId,
        playerId: player.id,
        displayId,
    }).returning();

    // Insert Numbers
    await db.insert(ticketNumbers).values(
        selectedNumbers.map(n => ({
            ticketId: ticket.id,
            number: n,
        }))
    );

    const cookieStore = await cookies();
    cookieStore.set(`player_${gameId}`, player.id, {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24, // 1 day
    });

    // Return ticket info instead of redirecting
    return {
        success: true,
        ticket: {
            id: ticket.id,
            displayId: ticket.displayId,
            numbers: selectedNumbers.map(n => ({ number: n })),
            gameId: gameId,
        },
        message: "Ticket generated successfully"
    };
}

export async function getTicket(ticketId: string) {
    const ticket = await db.query.tickets.findFirst({
        where: eq(tickets.id, ticketId),
        with: {
            numbers: true
        }
    });

    if (!ticket) return null;

    return {
        id: ticket.id,
        displayId: ticket.displayId,
        numbers: ticket.numbers.map(n => ({ number: n.number })),
        gameId: ticket.gameId,
    };
}

export async function getPlayerTicket(gameId: string) {
    const cookieStore = await cookies();
    const playerId = cookieStore.get(`player_${gameId}`)?.value;

    if (!playerId) return null;

    const ticket = await db.query.tickets.findFirst({
        where: and(eq(tickets.playerId, playerId), eq(tickets.gameId, gameId)),
        with: {
            numbers: true
        }
    });

    return ticket;
}

export async function resetGame(gameId: string) {
    const game = await db.query.games.findFirst({ where: eq(games.id, gameId) });
    if (!game) return { error: "Game not found" };

    // 1. Clear Drawn Numbers
    await db.delete(drawnNumbers).where(eq(drawnNumbers.gameId, gameId));

    // 2. Reset Status to 'waiting'
    await db.update(games).set({
        status: "waiting",
        // We can optionally clear drawSequence or keep it.
        // If we clear it, it will be regenerated on start.
        drawSequence: [],
    }).where(eq(games.id, gameId));

    revalidatePath(`/host/game/${gameId}`);
    revalidatePath(`/host/game/${gameId}/play`);
    redirect(`/host/game/${gameId}`);
}

export async function getDrawnNumbersAction(gameId: string) {
    const drawn = await db.query.drawnNumbers.findMany({
        where: eq(drawnNumbers.gameId, gameId),
        columns: {
            number: true
        }
    });
    return drawn.map(d => d.number);
}

export async function deleteGame(gameId: string) {
    await db.delete(games).where(eq(games.id, gameId));
    revalidatePath("/host/dashboard");
}

export async function joinGameByCode(code: string) {
    const game = await db.query.games.findFirst({
        where: eq(games.code, code)
    });

    if (!game) {
        return { error: "Invalid Game Code" };
    }

    return { gameId: game.id };
}
