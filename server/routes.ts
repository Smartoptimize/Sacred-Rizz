import type { Express } from "express";
import { createServer, type Server } from "http";
import authRoutes from "./routes/auth";
import scoreRoutes from "./routes/scores";
import achievementRoutes from "./routes/achievements";
import xpRoutes from "./routes/xp";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use("/api/auth", authRoutes);
  app.use("/api/scores", scoreRoutes);
  app.use("/api/achievements", achievementRoutes);
  app.use("/api/xp", xpRoutes);

  return httpServer;
}
