import { Router } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../replitAuth";
import { nanoid } from "nanoid";

const router = Router();

router.get("/preferences", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const prefs = await storage.getSpeedDatePreferences(userId);
    res.json(prefs || { userId });
  } catch (error) {
    console.error("Error fetching preferences:", error);
    res.status(500).json({ message: "Failed to fetch preferences" });
  }
});

router.put("/preferences", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const prefs = await storage.upsertSpeedDatePreferences(userId, req.body);
    res.json(prefs);
  } catch (error) {
    console.error("Error saving preferences:", error);
    res.status(500).json({ message: "Failed to save preferences" });
  }
});

router.get("/stats", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const stats = await storage.getSpeedDateStats(userId);
    res.json(stats || {
      totalDates: 0,
      totalConnections: 0,
      mutualMatchRate: 0,
      practiceSessionsCompleted: 0,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

router.post("/queue/join", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { sessionType = "live" } = req.body;
    
    const existingSession = await storage.findWaitingSpeedDateSession(userId);
    if (existingSession) {
      return res.json({ session: existingSession, status: "already_waiting" });
    }
    
    const matchableSession = await storage.findMatchableSpeedDateSession(userId);
    
    if (matchableSession) {
      const matched = await storage.matchSpeedDateSession(matchableSession.id, userId);
      return res.json({ session: matched, status: "matched" });
    }
    
    const session = await storage.createSpeedDateSession({
      sessionCode: nanoid(10),
      user1Id: userId,
      sessionType,
      status: "waiting",
    });
    
    res.json({ session, status: "waiting" });
  } catch (error) {
    console.error("Error joining queue:", error);
    res.status(500).json({ message: "Failed to join queue" });
  }
});

router.post("/queue/leave", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    await storage.cancelSpeedDateSession(userId);
    res.json({ success: true });
  } catch (error) {
    console.error("Error leaving queue:", error);
    res.status(500).json({ message: "Failed to leave queue" });
  }
});

router.get("/session/active", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    // First check for waiting session created by this user
    const waitingSession = await storage.findWaitingSpeedDateSession(userId);
    if (waitingSession) {
      return res.json(waitingSession);
    }
    // Check recent history for active sessions (matched, warmup, live, feedback)
    const history = await storage.getUserSpeedDateHistory(userId, 5);
    const activeSession = history.find(s => 
      ["waiting", "matched", "warmup", "live", "feedback"].includes(s.status)
    );
    if (activeSession) {
      // Fetch full session with user details
      const fullSession = await storage.getSpeedDateSession(activeSession.id);
      return res.json(fullSession);
    }
    res.json(null);
  } catch (error) {
    console.error("Error fetching active session:", error);
    res.status(500).json({ message: "Failed to fetch active session" });
  }
});

router.get("/session/:id", isAuthenticated, async (req: any, res) => {
  try {
    const session = await storage.getSpeedDateSession(parseInt(req.params.id));
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }
    res.json(session);
  } catch (error) {
    console.error("Error fetching session:", error);
    res.status(500).json({ message: "Failed to fetch session" });
  }
});

router.post("/session/:id/start", isAuthenticated, async (req: any, res) => {
  try {
    const session = await storage.startSpeedDateSession(parseInt(req.params.id));
    res.json(session);
  } catch (error) {
    console.error("Error starting session:", error);
    res.status(500).json({ message: "Failed to start session" });
  }
});

router.post("/session/:id/end", isAuthenticated, async (req: any, res) => {
  try {
    const session = await storage.endSpeedDateSession(parseInt(req.params.id));
    res.json(session);
  } catch (error) {
    console.error("Error ending session:", error);
    res.status(500).json({ message: "Failed to end session" });
  }
});

router.post("/session/:id/heart", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const sessionId = parseInt(req.params.id);
    const { hearted } = req.body;
    
    const result = await storage.heartSpeedDateSession(sessionId, userId, hearted);
    res.json(result);
  } catch (error) {
    console.error("Error updating heart:", error);
    res.status(500).json({ message: "Failed to update heart" });
  }
});

router.post("/session/:id/feedback", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const sessionId = parseInt(req.params.id);
    
    const feedback = await storage.createSpeedDateFeedback({
      sessionId,
      fromUserId: userId,
      ...req.body,
    });
    
    res.json(feedback);
  } catch (error) {
    console.error("Error submitting feedback:", error);
    res.status(500).json({ message: "Failed to submit feedback" });
  }
});

router.get("/prompts", isAuthenticated, async (req: any, res) => {
  try {
    const { category, limit = 5 } = req.query;
    const prompts = await storage.getSpeedDatePrompts(category as string, parseInt(limit as string));
    res.json(prompts);
  } catch (error) {
    console.error("Error fetching prompts:", error);
    res.status(500).json({ message: "Failed to fetch prompts" });
  }
});

router.get("/prompt/random", isAuthenticated, async (req: any, res) => {
  try {
    const { category, excludeIds } = req.query;
    const exclude = excludeIds ? (excludeIds as string).split(",").map(Number) : [];
    const prompt = await storage.getRandomSpeedDatePrompt(category as string, exclude);
    res.json(prompt);
  } catch (error) {
    console.error("Error fetching random prompt:", error);
    res.status(500).json({ message: "Failed to fetch prompt" });
  }
});

router.get("/connections", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const connections = await storage.getUserSpeedDateConnections(userId);
    res.json(connections);
  } catch (error) {
    console.error("Error fetching connections:", error);
    res.status(500).json({ message: "Failed to fetch connections" });
  }
});

router.get("/history", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { limit = 20 } = req.query;
    const history = await storage.getUserSpeedDateHistory(userId, parseInt(limit as string));
    res.json(history);
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({ message: "Failed to fetch history" });
  }
});

router.get("/events", isAuthenticated, async (req: any, res) => {
  try {
    const { status = "upcoming" } = req.query;
    const events = await storage.getSpeedDateEvents(status as string);
    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

router.get("/events/:id", isAuthenticated, async (req: any, res) => {
  try {
    const event = await storage.getSpeedDateEvent(parseInt(req.params.id));
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  } catch (error) {
    console.error("Error fetching event:", error);
    res.status(500).json({ message: "Failed to fetch event" });
  }
});

router.post("/events/:id/register", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const eventId = parseInt(req.params.id);
    
    const registration = await storage.registerForSpeedDateEvent(eventId, userId, req.body);
    res.json(registration);
  } catch (error) {
    console.error("Error registering for event:", error);
    res.status(500).json({ message: "Failed to register for event" });
  }
});

router.post("/events/:id/checkin", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const eventId = parseInt(req.params.id);
    const { checkInCode } = req.body;
    
    const result = await storage.checkInToSpeedDateEvent(eventId, userId, checkInCode);
    res.json(result);
  } catch (error) {
    console.error("Error checking in:", error);
    res.status(500).json({ message: "Failed to check in" });
  }
});

router.get("/boosts", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const boosts = await storage.getUserSpeedDateBoosts(userId);
    res.json(boosts);
  } catch (error) {
    console.error("Error fetching boosts:", error);
    res.status(500).json({ message: "Failed to fetch boosts" });
  }
});

router.post("/boosts/use", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { boostType, sessionId } = req.body;
    
    const result = await storage.useSpeedDateBoost(userId, boostType, sessionId);
    res.json(result);
  } catch (error) {
    console.error("Error using boost:", error);
    res.status(500).json({ message: "Failed to use boost" });
  }
});

router.get("/leaderboard", isAuthenticated, async (req: any, res) => {
  try {
    const leaderboard = await storage.getSpeedDateLeaderboard();
    res.json(leaderboard);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({ message: "Failed to fetch leaderboard" });
  }
});

router.get("/success-stories", isAuthenticated, async (req: any, res) => {
  try {
    const stories = await storage.getSpeedDateSuccessStories();
    res.json(stories);
  } catch (error) {
    console.error("Error fetching success stories:", error);
    res.status(500).json({ message: "Failed to fetch success stories" });
  }
});

router.post("/practice/start", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    
    const session = await storage.createSpeedDateSession({
      sessionCode: nanoid(10),
      user1Id: userId,
      sessionType: "practice",
      status: "warmup",
    });
    
    res.json(session);
  } catch (error) {
    console.error("Error starting practice:", error);
    res.status(500).json({ message: "Failed to start practice" });
  }
});

export default router;
