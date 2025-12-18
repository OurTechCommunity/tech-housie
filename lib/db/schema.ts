import { pgTable, text, timestamp, integer, boolean, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const games = pgTable("games", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().default("Untitled Game"),
  code: text("code").notNull().unique(),
  status: text("status", { enum: ["waiting", "active", "completed"] })
    .notNull()
    .default("waiting"),
  rangeStart: integer("range_start").notNull(),
  rangeEnd: integer("range_end").notNull(),
  ticketNumberCount: integer("ticket_number_count").notNull().default(5),
  drawSequence: integer("draw_sequence").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Questions Table
export const questions = pgTable(
  "questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    gameId: uuid("game_id")
      .references(() => games.id, { onDelete: "cascade" })
      .notNull(),
    number: integer("number").notNull(),
    content: text("content").notNull(), // Markdown content
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("game_number_idx").on(t.gameId, t.number)]
);

// Players (Anonymous mostly)
export const players = pgTable("players", {
  id: uuid("id").defaultRandom().primaryKey(),
  gameId: uuid("game_id")
    .references(() => games.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

// Tickets
export const tickets = pgTable("tickets", {
  id: uuid("id").defaultRandom().primaryKey(),
  gameId: uuid("game_id")
    .references(() => games.id, { onDelete: "cascade" })
    .notNull(),
  playerId: uuid("player_id")
    .references(() => players.id, { onDelete: "cascade" })
    .notNull(),
  displayId: text("display_id").notNull(), // 6-digit ID
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => ({
  gameDisplayIdx: uniqueIndex("game_display_idx").on(t.gameId, t.displayId),
}));

// Ticket Numbers (Grid)
export const ticketNumbers = pgTable("ticket_numbers", {
  id: uuid("id").defaultRandom().primaryKey(),
  ticketId: uuid("ticket_id")
    .references(() => tickets.id, { onDelete: "cascade" })
    .notNull(),
  number: integer("number").notNull(),
});

export const drawnNumbers = pgTable("drawn_numbers", {
  id: uuid("id").defaultRandom().primaryKey(),
  gameId: uuid("game_id")
    .references(() => games.id, { onDelete: "cascade" })
    .notNull(),
  number: integer("number").notNull(),
  drawnAt: timestamp("drawn_at").defaultNow().notNull(),
}, (t) => ({
  gameNumberIdx: uniqueIndex("drawn_game_number_idx").on(t.gameId, t.number),
}));

// Relations
export const gamesRelations = relations(games, ({ many }) => ({
  questions: many(questions),
  players: many(players),
  tickets: many(tickets),
  drawnNumbers: many(drawnNumbers),
}));

export const questionsRelations = relations(questions, ({ one }) => ({
  game: one(games, {
    fields: [questions.gameId],
    references: [games.id],
  }),
}));

export const playersRelations = relations(players, ({ one, many }) => ({
  game: one(games, {
    fields: [players.gameId],
    references: [games.id],
  }),
  ticket: one(tickets), // Assuming 1 ticket per player for now
}));

export const ticketsRelations = relations(tickets, ({ one, many }) => ({
  game: one(games, {
    fields: [tickets.gameId],
    references: [games.id],
  }),
  player: one(players, {
    fields: [tickets.playerId],
    references: [players.id],
  }),
  numbers: many(ticketNumbers),
}));

export const ticketNumbersRelations = relations(ticketNumbers, ({ one }) => ({
  ticket: one(tickets, {
    fields: [ticketNumbers.ticketId],
    references: [tickets.id],
  }),
}));

export const drawnNumbersRelations = relations(drawnNumbers, ({ one }) => ({
  game: one(games, {
    fields: [drawnNumbers.gameId],
    references: [games.id],
  }),
}));
