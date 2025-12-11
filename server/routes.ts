import type { Express } from "express";
import { createServer, type Server } from "http";
import authRoutes from "./routes/auth";
import scoreRoutes from "./routes/scores";
import achievementRoutes from "./routes/achievements";
import xpRoutes from "./routes/xp";
import missionRoutes from "./routes/missions";
import unlockRoutes from "./routes/unlock";
import sessionRoutes from "./routes/session";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use("/api/auth", authRoutes);
  app.use("/api/scores", scoreRoutes);
  app.use("/api/achievements", achievementRoutes);
  app.use("/api/xp", xpRoutes);
  app.use("/api/missions", missionRoutes);
  app.use("/api/unlock", unlockRoutes);
  app.use("/api/session", sessionRoutes);

  return httpServer;
}
