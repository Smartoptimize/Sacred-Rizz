import { Router } from "express";
import { storage } from "../storage";
import { isAuthenticated } from "../replitAuth";
import { nanoid } from "nanoid";
import { findBestMatch, calculateCompatibility } from "../engine/compatibilityMatcher";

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

// Readiness check endpoint - returns user's readiness status for live dating
router.get("/readiness", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const totalSessions = user.totalSessions || 0;
    const avgScore = user.avgScore || 0;
    
    // Readiness requirements: 5 AI sessions + 65 average score
    const minSessions = 5;
    const minAvgScore = 65;
    
    const isReady = totalSessions >= minSessions && avgScore >= minAvgScore;
    const sessionsNeeded = Math.max(0, minSessions - totalSessions);
    const scoreNeeded = avgScore < minAvgScore ? minAvgScore - avgScore : 0;
    
    res.json({
      isReady,
      totalSessions,
      avgScore,
      minSessions,
      minAvgScore,
      sessionsNeeded,
      scoreNeeded,
      message: isReady 
        ? "Your presence is strong enough to connect with others"
        : sessionsNeeded > 0 
          ? `Complete ${sessionsNeeded} more practice session${sessionsNeeded > 1 ? 's' : ''} with Saphira`
          : `Raise your average score to ${minAvgScore} (currently ${Math.round(avgScore)})`
    });
  } catch (error) {
    console.error("Error checking readiness:", error);
    res.status(500).json({ message: "Failed to check readiness" });
  }
});

router.post("/queue/join", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { sessionType = "live" } = req.body;
    
    // READINESS GATE: Check if user meets requirements for live dating
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const totalSessions = user.totalSessions || 0;
    const avgScore = user.avgScore || 0;
    const minSessions = 5;
    const minAvgScore = 65;
    
    if (totalSessions < minSessions) {
      return res.status(403).json({ 
        message: "Not ready yet",
        reason: "sessions",
        sessionsNeeded: minSessions - totalSessions,
        hint: `Complete ${minSessions - totalSessions} more practice session${minSessions - totalSessions > 1 ? 's' : ''} with Saphira to unlock live dating`
      });
    }
    
    if (avgScore < minAvgScore) {
      return res.status(403).json({ 
        message: "Not ready yet",
        reason: "score",
        scoreNeeded: minAvgScore - avgScore,
        hint: `Raise your average score to ${minAvgScore} (currently ${Math.round(avgScore)}) to unlock live dating`
      });
    }
    
    const existingSession = await storage.findWaitingSpeedDateSession(userId);
    if (existingSession) {
      return res.json({ session: existingSession, status: "already_waiting" });
    }
    
    // Get all waiting users for compatibility matching
    const waitingUsers = await storage.getAllWaitingSpeedDateUsers(userId);
    
    if (waitingUsers.length > 0) {
      // Find the best match based on personality and astrology compatibility
      const bestMatch = await findBestMatch(userId, waitingUsers);
      
      if (bestMatch) {
        // Find the session for this matched user
        const matchableSession = await storage.findWaitingSpeedDateSession(bestMatch.matchedUserId);
        
        if (matchableSession) {
          const matched = await storage.matchSpeedDateSession(
            matchableSession.id, 
            userId, 
            bestMatch.compatibility.overallScore
          );
          
          // Return match with compatibility info
          return res.json({ 
            session: matched, 
            status: "matched",
            compatibility: {
              score: bestMatch.compatibility.overallScore,
              astroScore: bestMatch.compatibility.astroScore,
              personalityScore: bestMatch.compatibility.personalityScore,
              reasons: bestMatch.compatibility.matchReasons,
              breakdown: bestMatch.compatibility.breakdown
            }
          });
        }
      }
    }
    
    // No compatible match found, create waiting session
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
    
    // Add compatibility info if both users exist
    let compatibility = null;
    if (session.user1Id && session.user2Id) {
      try {
        compatibility = await calculateCompatibility(session.user1Id, session.user2Id);
      } catch (e) {
        console.error("Error calculating compatibility:", e);
      }
    }
    
    res.json({ ...session, compatibility });
  } catch (error) {
    console.error("Error fetching session:", error);
    res.status(500).json({ message: "Failed to fetch session" });
  }
});

// Get compatibility between current user and another user
router.get("/compatibility/:userId", isAuthenticated, async (req: any, res) => {
  try {
    const currentUserId = req.user.claims.sub;
    const otherUserId = req.params.userId;
    
    const compatibility = await calculateCompatibility(currentUserId, otherUserId);
    res.json(compatibility);
  } catch (error) {
    console.error("Error calculating compatibility:", error);
    res.status(500).json({ message: "Failed to calculate compatibility" });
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
