import { pgTable, text, serial, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const categorySchema = z.object({
  title: z.string().min(1, "Category title cannot be empty"),
  color: z.string().default("#facc15"),
  words: z.array(z.string().min(1)).min(2, "At least 2 words required per category")
});

export const gameDataSchema = z.object({
  categories: z.array(categorySchema).min(1, "At least 1 category required"),
  author: z.string().optional(),
});

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  data: jsonb("data").$type<z.infer<typeof gameDataSchema>>().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertGameSchema = createInsertSchema(games).omit({ id: true, createdAt: true });

export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof games.$inferSelect;
export type Category = z.infer<typeof categorySchema>;
export type GameData = z.infer<typeof gameDataSchema>;
