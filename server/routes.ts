import type { Express } from "express";
import { createServer, type Server } from "http";
import authRoutes from "./routes/auth";
import scoreRoutes from "./routes/scores";
import achievementRoutes from "./routes/achievements";
import xpRoutes from "./routes/xp";
import missionRoutes from "./routes/missions";
import unlockRoutes from "./routes/unlock";
import sessionRoutes from "./routes/session";
import adminRoutes from "./routes/admin";
import subscriptionRoutes from "./routes/subscriptions";
import museRoutes from "./routes/muses";
import ritualRoutes from "./routes/rituals";
import analyticsRoutes from "./routes/analytics";
import billingRoutes from "./routes/billing";
import complianceRoutes from "./routes/compliance";
import partnerRoutes from "./routes/partner";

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
  app.use("/api/admin", adminRoutes);
  app.use("/api/subscriptions", subscriptionRoutes);
  app.use("/api/muses", museRoutes);
  app.use("/api/rituals", ritualRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/billing", billingRoutes);
  app.use("/api/compliance", complianceRoutes);
  app.use("/api/partner", partnerRoutes);

  return httpServer;
}
