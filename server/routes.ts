import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existingGames = await storage.getGames();
  if (existingGames.length === 0) {
    await storage.createGame({
      title: "Sample Connection Game",
      data: {
        categories: [
          {
            title: "COLORS",
            color: "#facc15",
            words: ["RED", "BLUE", "GREEN", "YELLOW"]
          },
          {
            title: "FRUITS",
            color: "#4ade80",
            words: ["APPLE", "BANANA", "ORANGE", "PEAR", "GRAPE"]
          },
          {
            title: "ANIMALS",
            color: "#60a5fa",
            words: ["DOG", "CAT", "LION", "TIGER", "BEAR", "ELEPHANT"]
          },
          {
            title: "VEHICLES",
            color: "#f87171",
            words: ["CAR", "TRUCK", "BUS", "BIKE"]
          }
        ]
      }
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.games.list.path, async (req, res) => {
    try {
      const games = await storage.getGames();
      res.json(games);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.games.get.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(404).json({ message: "Game not found" });
      }
      const game = await storage.getGame(id);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      res.json(game);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.games.create.path, async (req, res) => {
    try {
      const input = api.games.create.input.parse(req.body);
      const game = await storage.createGame(input);
      res.status(201).json(game);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Call seed database after routes are registered
  seedDatabase().catch(console.error);

  return httpServer;
}
