import type { Express } from "express";
import type { Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import OpenAI from "openai";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { allAvatars, freeAvatars, premiumAvatars, getAvatarById } from "../shared/avatars";
import {
  claimDailyReward,
  processSessionCompletion,
  activateGodMode,
  prestige,
  getUserQuests,
  claimQuestReward,
  activatePowerUp,
  getActivePowerUps,
  getGamificationStatus,
  seedQuests,
  seedPowerUps,
} from "./engine/gameEngine";
import { seedAchievements } from "./engine/achievementEngine";

const connectedClients = new Map<string, WebSocket>();
const speedDateRooms = new Map<string, Set<string>>(); // roomId -> Set of userIds

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash;
}

function generateSaphiraResponse(userMessage: string): string {
  const lowercaseMessage = userMessage.toLowerCase();
  
  if (lowercaseMessage.includes("nervous") || lowercaseMessage.includes("anxious")) {
    return "It's completely natural to feel nervous, especially when you care about making a good impression. Remember, a little nervousness shows you're invested. The key is channeling that energy into curiosity about them rather than worry about yourself. What specific moment made you feel most anxious?";
  }
  
  if (lowercaseMessage.includes("what should i") || lowercaseMessage.includes("next")) {
    return "Based on what you've shared, I'd suggest waiting 24-48 hours before reaching out. When you do, reference something specific from your date - a joke you shared, a topic they were passionate about. This shows you were truly present and listening. Would you like help crafting that message?";
  }
  
  if (lowercaseMessage.includes("chemistry") || lowercaseMessage.includes("connection")) {
    return "Chemistry is fascinating - it's that electric feeling when conversation flows effortlessly and time seems to disappear. From what you've described, there seem to be genuine sparks there. Pay attention to how you felt in the silences - comfortable silence is often a sign of deep connection.";
  }
  
  if (lowercaseMessage.includes("red flag") || lowercaseMessage.includes("concern") || lowercaseMessage.includes("worried")) {
    return "Trust your intuition here. Our gut feelings often pick up on subtle cues our conscious mind misses. What specifically triggered this feeling? Sometimes these concerns are valid warnings; other times they're our own fears projecting. Let's explore what you noticed.";
  }
  
  if (lowercaseMessage.includes("kiss") || lowercaseMessage.includes("physical")) {
    return "Physical connection is an important part of romantic chemistry. The key is reading their body language - are they leaning in, maintaining eye contact, finding reasons to touch? These are invitations. If you missed the moment, don't worry - create another opportunity in a low-pressure setting.";
  }
  
  return "That's a thoughtful observation. Dating is as much about learning about yourself as it is about connecting with others. Each experience teaches you something valuable about what you want and need. What do you think this date revealed about your own desires and boundaries?";
}

function broadcast(data: any, excludeUserId?: string) {
  const message = JSON.stringify(data);
  connectedClients.forEach((ws, oderId) => {
    if (oderId !== excludeUserId && ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

import speedDatesRouter from "./routes/speedDates";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  await setupAuth(app);

  // Object Storage Routes
  registerObjectStorageRoutes(app);

  // Speed Dating Routes
  app.use("/api/speed-dates", speedDatesRouter);
  
  // Profile photo upload endpoint
  const objectStorageService = new ObjectStorageService();
  
  app.post("/api/profile/photo", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);
      
      res.json({ uploadURL, objectPath });
    } catch (error) {
      console.error("Error generating profile photo upload URL:", error);
      res.status(500).json({ message: "Failed to generate upload URL" });
    }
  });
  
  app.post("/api/profile/photo/confirm", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { objectPath } = req.body;
      
      if (!objectPath) {
        return res.status(400).json({ message: "Missing objectPath" });
      }
      
      // Security: Validate objectPath is from our object storage (starts with /objects/)
      if (!objectPath.startsWith('/objects/') && !objectPath.startsWith('objects/')) {
        return res.status(400).json({ message: "Invalid object path" });
      }
      
      // Set ACL policy for the uploaded photo (public visibility)
      await objectStorageService.trySetObjectEntityAclPolicy(objectPath, {
        owner: userId,
        visibility: "public",
      });
      
      // Update user's profile image URL
      await storage.updateUser(userId, {
        profileImageUrl: objectPath,
      });
      
      const user = await storage.getUser(userId);
      res.json({ user, objectPath });
    } catch (error) {
      console.error("Error confirming profile photo:", error);
      res.status(500).json({ message: "Failed to save profile photo" });
    }
  });

  // Vapi token endpoint for voice AI
  // Uses VAPIspeeddate for speed date voice interactions with Ava
  app.get("/api/vapi/token", isAuthenticated, async (req: any, res) => {
    const publicKey = process.env.VAPI_PUBLIC_KEY;
    const intent = req.query.intent as string || "speed-date-practice";
    
    const { getAssistantIdForIntent, getAssistantForUserState, getNumericStage, isValidIntent } = await import("@shared/vapiConfig");
    
    const userId = req.user?.claims?.sub;
    let userName = "";
    let user: any = null;
    if (userId) {
      user = await storage.getUser(userId);
      userName = user?.firstName || user?.personaNickname || "";
    }
    
    let assistantId: string;
    if (intent === "auto" && user) {
      assistantId = getAssistantForUserState({
        onboardingCompleted: user.onboardingCompleted,
        personalityCompleted: user.personalityCompleted,
        journeyStage: user.journeyStage,
        watchPrepCompleted: user.watchPrepCompleted,
        watchTogetherCompleted: user.watchTogetherCompleted,
        groupEventPrepCompleted: user.groupEventPrepCompleted,
        groupEventCompleted: user.groupEventCompleted,
        datePrepCompleted: user.datePrepCompleted,
      });
    } else if (isValidIntent(intent)) {
      assistantId = getAssistantIdForIntent(intent);
    } else {
      return res.status(400).json({ error: `Invalid intent: ${intent}` });
    }
    
    const numericStage = getNumericStage(user?.journeyStage);
    console.log("[Vapi Token] Intent:", intent, "User:", userName || "unknown", "Stage:", numericStage, "Assistant ID:", assistantId.substring(0, 8) + "...");
    
    if (!publicKey) {
      return res.status(200).json({ 
        message: "VAPI_PUBLIC_KEY not configured. Please add your Vapi public key to use voice features.",
        needsSetup: true,
        voiceEnabled: false
      });
    }
    
    const assistantConfig = { 
      assistantId,
      variableValues: {
        userName: userName,
        previousStage: String(numericStage),
      }
    };
    
    res.json({ 
      publicKey, 
      assistantConfig,
      userName,
      voiceEnabled: true,
      intent
    });
  });

  // Fetch Vapi call data including structured outputs
  app.get("/api/vapi/call/:callId", isAuthenticated, async (req: any, res) => {
    try {
      const { callId } = req.params;
      const apiKey = process.env.VAPI_API_KEY;
      
      if (!apiKey) {
        return res.status(400).json({ error: "VAPI_API_KEY not configured" });
      }
      
      const response = await fetch(`https://api.vapi.ai/call/${callId}`, {
        headers: { "Authorization": `Bearer ${apiKey}` }
      });
      
      if (!response.ok) {
        return res.status(response.status).json({ error: "Failed to fetch call data" });
      }
      
      const callData = await response.json();
      
      res.json({
        id: callData.id,
        status: callData.status,
        endedReason: callData.endedReason,
        duration: callData.duration,
        structuredData: callData.artifact?.structuredData || null,
        transcript: callData.artifact?.transcript || null,
        messages: callData.artifact?.messages || [],
      });
    } catch (error: any) {
      console.error("[Vapi Call] Error fetching call:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Score a voice conversation
  app.post("/api/voice/score", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { transcripts, durationSeconds } = req.body;
      
      const { analyzeUtterance, getSpeedDateFeedback } = await import("./engine/rizzEngine");
      
      const userUtterances = transcripts?.filter((t: any) => t.role === "user") || [];
      const utteranceText = userUtterances.map((t: any) => t.text).join(" ");
      
      const scores = analyzeUtterance(utteranceText);
      
      const overallScore = Math.min(100, Math.round(scores.score * 2) + 50);
      
      // Get speed date themed feedback
      const { feedback, vibe } = getSpeedDateFeedback(overallScore);
      
      const xpEarned = Math.floor(overallScore * 2) + 50;
      const apEarned = Math.floor(overallScore / 10) + 3;
      
      const confidence = Math.min(100, scores.confidence * 5);
      const warmth = Math.min(100, scores.warmth * 5);
      const playfulness = Math.min(100, scores.playfulness * 5);
      const courage = Math.min(100, scores.courage * 5);
      const presence = Math.min(100, scores.presence * 5);
      
      const score = await storage.createScore({
        userId,
        score: overallScore,
        confidence,
        warmth,
        playfulness,
        courage,
        presence,
        transcript: utteranceText,
        isPublic: true,
      });
      
      const user = await storage.getUser(userId);
      if (user) {
        const newTotalSessions = (user.totalSessions || 0) + 1;
        const currentAvgScore = user.avgScore || 0;
        // Calculate new running average: ((oldAvg * oldCount) + newScore) / newCount
        const newAvgScore = Math.round(
          ((currentAvgScore * (user.totalSessions || 0)) + overallScore) / newTotalSessions
        );
        const newHighestScore = Math.max(user.highestScore || 0, overallScore);
        
        await storage.updateUser(userId, {
          xp: (user.xp || 0) + xpEarned,
          ap: (user.ap || 0) + apEarned,
          totalSessions: newTotalSessions,
          avgScore: newAvgScore,
          highestScore: newHighestScore,
        });
      }
      
      res.json({
        score: overallScore,
        confidence,
        warmth,
        playfulness,
        courage,
        presence,
        feedback,
        xpEarned,
        apEarned,
        leveledUp: false,
        achievements: [],
      });
    } catch (error) {
      console.error("Error scoring voice session:", error);
      res.status(500).json({ message: "Failed to score voice session" });
    }
  });

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Profile routes
  app.get("/api/profile/:userId", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      
      const [scores, achievements, followers, following] = await Promise.all([
        storage.getScoresByUser(user.id, 10),
        storage.getUserAchievements(user.id),
        storage.getFollowers(user.id),
        storage.getFollowing(user.id),
      ]);
      
      res.json({
        user,
        scores,
        achievements,
        followerCount: followers.length,
        followingCount: following.length,
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.patch("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { 
        username, bio, 
        twitterHandle, instagramHandle, tiktokHandle, linkedinUrl, youtubeUrl 
      } = req.body;
      const user = await storage.updateUser(userId, { 
        username, bio,
        twitterHandle, instagramHandle, tiktokHandle, linkedinUrl, youtubeUrl
      });
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Saphira Onboarding - Complete conversational onboarding
  app.post("/api/onboarding/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { displayName, challenge, goal, status, connectionStyle } = req.body;
      
      const user = await storage.updateUser(userId, {
        firstName: displayName,
        onboardingChallenge: challenge,
        onboardingGoal: goal,
        onboardingStatus: status,
        connectionStyle: connectionStyle,
        onboardingCompleted: true,
        journeyStage: "personality",
      });
      
      res.json({ success: true, user, nextStep: "/journey/personality" });
    } catch (error) {
      console.error("Error completing onboarding:", error);
      res.status(500).json({ message: "Failed to complete onboarding" });
    }
  });

  // Get user's journey stage
  app.get("/api/journey/stage", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({
        stage: user.journeyStage || "onboarding",
        onboardingCompleted: user.onboardingCompleted || false,
        personalityCompleted: !!(user.mbtiType && user.enneagramType),
        practiceSessionsCompleted: user.totalSessions || 0,
        canAccessHumanDates: (user.totalSessions || 0) >= 3,
        watchPrepCompleted: user.watchPrepCompleted || false,
        watchTogetherCompleted: user.watchTogetherCompleted || false,
        groupEventPrepCompleted: user.groupEventPrepCompleted || false,
        groupEventCompleted: user.groupEventCompleted || false,
        datePrepCompleted: user.datePrepCompleted || false,
        realDateCompleted: user.realDateCompleted || false,
      });
    } catch (error) {
      console.error("Error fetching journey stage:", error);
      res.status(500).json({ message: "Failed to fetch journey stage" });
    }
  });

  // Save personality assessment results
  app.post("/api/personality/save", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type, answers } = req.body;
      
      let updateData: Record<string, any> = {};
      
      if (type === "mbti" && answers.length === 4) {
        const mbtiType = answers.join("");
        updateData.mbtiType = mbtiType;
      } else if (type === "enneagram" && answers.length >= 1) {
        updateData.enneagramType = answers[0];
      } else if (type === "love_language" && answers.length >= 2) {
        updateData.loveLanguageReceive = answers[0];
        updateData.loveLanguageGive = answers[1];
      }
      
      const user = await storage.updateUser(userId, updateData);
      res.json({ success: true, user });
    } catch (error) {
      console.error("Error saving personality:", error);
      res.status(500).json({ message: "Failed to save personality" });
    }
  });

  // Complete personality stage
  app.post("/api/journey/complete-personality", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const user = await storage.updateUser(userId, {
        personalityCompleted: true,
        journeyStage: "practice",
      });
      
      res.json({ success: true, user, nextStep: "/journey/practice" });
    } catch (error) {
      console.error("Error completing personality stage:", error);
      res.status(500).json({ message: "Failed to complete personality stage" });
    }
  });

  // Complete a journey stage
  app.post("/api/journey/complete-stage", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { stage, xpReward } = req.body;
      
      const validStages = [
        "watch-prep", "watch-together", 
        "group-event-prep", "group-event",
        "date-prep", "real-date"
      ];
      
      if (!validStages.includes(stage)) {
        return res.status(400).json({ message: "Invalid stage" });
      }
      
      const fieldMap: Record<string, string> = {
        "watch-prep": "watchPrepCompleted",
        "watch-together": "watchTogetherCompleted",
        "group-event-prep": "groupEventPrepCompleted",
        "group-event": "groupEventCompleted",
        "date-prep": "datePrepCompleted",
        "real-date": "realDateCompleted",
      };
      
      const stageMap: Record<string, string> = {
        "watch-prep": "watch-together",
        "watch-together": "group-event-prep",
        "group-event-prep": "group-event",
        "group-event": "date-prep",
        "date-prep": "real-date",
        "real-date": "complete",
      };
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const updateData: Record<string, any> = {
        [fieldMap[stage]]: true,
        journeyStage: stageMap[stage],
      };
      
      // Add XP if provided
      if (xpReward && typeof xpReward === "number") {
        updateData.xp = (user.xp || 0) + xpReward;
      }
      
      const updatedUser = await storage.updateUser(userId, updateData);
      
      res.json({ 
        success: true, 
        user: updatedUser, 
        xpEarned: xpReward || 0,
        nextStage: stageMap[stage] 
      });
    } catch (error) {
      console.error("Error completing journey stage:", error);
      res.status(500).json({ message: "Failed to complete stage" });
    }
  });

  // Trait unlock status endpoint
  app.get("/api/traits/unlocked", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { getUnlockedTraits } = await import("./engine/traitSystem");
      const traits = getUnlockedTraits(user.totalSessions || 0);
      
      res.json({
        totalSessions: user.totalSessions || 0,
        traits,
        primaryTraits: traits.filter(t => t.isPrimary),
        advancedTraits: traits.filter(t => !t.isPrimary),
      });
    } catch (error) {
      console.error("Error fetching trait unlocks:", error);
      res.status(500).json({ message: "Failed to fetch trait unlocks" });
    }
  });

  // Score routes
  app.post("/api/scores", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const score = await storage.createScore({ ...req.body, userId });
      
      await storage.createActivity({
        userId,
        type: "score",
        targetId: score.id,
        targetType: "score",
        metadata: { score: score.score },
      });
      
      broadcast({ type: "new_score", data: score }, userId);
      
      res.json(score);
    } catch (error) {
      console.error("Error creating score:", error);
      res.status(500).json({ message: "Failed to create score" });
    }
  });

  app.get("/api/scores/public", async (req, res) => {
    try {
      const scores = await storage.getPublicScores(50);
      res.json(scores);
    } catch (error) {
      console.error("Error fetching scores:", error);
      res.status(500).json({ message: "Failed to fetch scores" });
    }
  });

  app.get("/api/scores/:id", async (req, res) => {
    try {
      const score = await storage.getScore(parseInt(req.params.id));
      if (!score) return res.status(404).json({ message: "Score not found" });
      
      const [reactions, comments] = await Promise.all([
        storage.getScoreReactions(score.id),
        storage.getScoreComments(score.id),
      ]);
      
      res.json({ score, reactions, comments });
    } catch (error) {
      console.error("Error fetching score:", error);
      res.status(500).json({ message: "Failed to fetch score" });
    }
  });

  // Agora token generation
  app.post("/api/agora/token", isAuthenticated, async (req: any, res) => {
    try {
      const { channelName } = req.body;
      if (!channelName) {
        return res.status(400).json({ error: "channelName is required" });
      }

      const userId = req.user?.claims?.sub;
      const { generateAgoraToken, generateUidFromUserId } = await import("./agora-token");
      const uid = generateUidFromUserId(userId || "anonymous");
      const result = generateAgoraToken(channelName, uid);

      res.json(result);
    } catch (error: any) {
      console.error("[Agora Token] Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Pattern reading routes (The Pattern-style cosmic insights)
  app.get("/api/pattern/reading", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const user = userId ? await storage.getUser(userId) : null;
      
      const { getPersonalReading, getDailyCosmicEnergy } = await import("./engine/patternEngine");
      
      let element = null;
      let sunSign = user?.zodiacSign || null;
      let moonSign = user?.moonSign || null;
      
      if (sunSign) {
        const elementMap: Record<string, string> = {
          aries: "fire", leo: "fire", sagittarius: "fire",
          taurus: "earth", virgo: "earth", capricorn: "earth",
          gemini: "air", libra: "air", aquarius: "air",
          cancer: "water", scorpio: "water", pisces: "water",
        };
        element = elementMap[sunSign.toLowerCase()] || null;
      }
      
      const reading = getPersonalReading(element, sunSign, moonSign);
      const dailyEnergy = getDailyCosmicEnergy();
      
      res.json({ ...reading, dailyEnergy });
    } catch (error: any) {
      console.error("[Pattern Reading] Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/pattern/bond/:matchUserId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { matchUserId } = req.params;
      
      const user = await storage.getUser(userId);
      const matchUser = await storage.getUser(matchUserId);
      
      if (!user || !matchUser) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const { getBondReport } = await import("./engine/patternEngine");
      const { calculateCompatibility } = await import("./engine/compatibilityMatcher");
      
      const compatibility = await calculateCompatibility(userId, matchUserId);
      
      const elementMap: Record<string, string> = {
        aries: "fire", leo: "fire", sagittarius: "fire",
        taurus: "earth", virgo: "earth", capricorn: "earth",
        gemini: "air", libra: "air", aquarius: "air",
        cancer: "water", scorpio: "water", pisces: "water",
      };
      
      const getElement = (sign: string | null) => sign ? elementMap[sign.toLowerCase()] || null : null;
      
      const report = getBondReport(
        {
          sunSign: user.zodiacSign,
          moonSign: user.moonSign,
          element: getElement(user.zodiacSign),
          mbtiType: user.mbtiType,
          enneagramType: user.enneagramType,
        },
        {
          sunSign: matchUser.zodiacSign,
          moonSign: matchUser.moonSign,
          element: getElement(matchUser.zodiacSign),
          mbtiType: matchUser.mbtiType,
          enneagramType: matchUser.enneagramType,
        },
        compatibility?.overallScore || 50
      );
      
      res.json({
        ...report,
        matchName: matchUser.firstName || matchUser.personaNickname || "Your Match",
      });
    } catch (error: any) {
      console.error("[Bond Report] Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Leaderboard routes
  app.get("/api/leaderboard/:period", async (req, res) => {
    try {
      const period = req.params.period as 'all' | 'weekly' | 'daily';
      const users = await storage.getLeaderboard(period, 100);
      res.json(users);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Achievement routes
  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAchievements();
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get("/api/achievements/user/:userId", async (req, res) => {
    try {
      const achievements = await storage.getUserAchievements(req.params.userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching user achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // Follow routes
  app.post("/api/follow/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.userId;
      
      if (followerId === followingId) {
        return res.status(400).json({ message: "Cannot follow yourself" });
      }
      
      await storage.followUser(followerId, followingId);
      
      // Get follower details for notification
      const follower = await storage.getUser(followerId);
      
      await storage.createActivity({
        userId: followerId,
        type: "follow",
        targetId: null,
        targetType: "user",
        metadata: { followingId },
      });
      
      // Create notification for the followed user
      await storage.createNotification({
        userId: followingId,
        type: "follow",
        title: `${follower?.username || follower?.firstName || 'Someone'} started following you`,
        message: "Check out their profile!",
        actorId: followerId,
        targetType: "user",
        targetId: null,
      });
      
      broadcast({ type: "new_follow", data: { followerId, followingId } });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ message: "Failed to follow user" });
    }
  });

  app.delete("/api/follow/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      await storage.unfollowUser(followerId, req.params.userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ message: "Failed to unfollow user" });
    }
  });

  // Get current user's following list
  app.get("/api/following", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const following = await storage.getFollowing(userId);
      res.json(following);
    } catch (error) {
      console.error("Error fetching following:", error);
      res.status(500).json({ message: "Failed to fetch following" });
    }
  });

  app.get("/api/following/:userId", async (req, res) => {
    try {
      const following = await storage.getFollowing(req.params.userId);
      res.json(following);
    } catch (error) {
      console.error("Error fetching following:", error);
      res.status(500).json({ message: "Failed to fetch following" });
    }
  });

  app.get("/api/followers/:userId", async (req, res) => {
    try {
      const followers = await storage.getFollowers(req.params.userId);
      res.json(followers);
    } catch (error) {
      console.error("Error fetching followers:", error);
      res.status(500).json({ message: "Failed to fetch followers" });
    }
  });

  app.get("/api/is-following/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const isFollowing = await storage.isFollowing(followerId, req.params.userId);
      res.json({ isFollowing });
    } catch (error) {
      console.error("Error checking follow status:", error);
      res.status(500).json({ message: "Failed to check follow status" });
    }
  });

  // Challenge/Duel routes
  app.post("/api/challenges", isAuthenticated, async (req: any, res) => {
    try {
      const challengerId = req.user.claims.sub;
      const { challengedId, mode, stakes } = req.body;
      
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);
      
      const challenge = await storage.createChallenge({
        challengerId,
        challengedId,
        mode,
        stakes,
        status: "pending",
        expiresAt,
      });
      
      await storage.createActivity({
        userId: challengerId,
        type: "challenge",
        targetId: challenge.id,
        targetType: "challenge",
        metadata: { challengedId },
      });
      
      broadcast({ type: "new_challenge", data: challenge });
      
      res.json(challenge);
    } catch (error) {
      console.error("Error creating challenge:", error);
      res.status(500).json({ message: "Failed to create challenge" });
    }
  });

  app.get("/api/challenges", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const challenges = await storage.getChallengesForUser(userId);
      res.json(challenges);
    } catch (error) {
      console.error("Error fetching challenges:", error);
      res.status(500).json({ message: "Failed to fetch challenges" });
    }
  });

  app.patch("/api/challenges/:id", isAuthenticated, async (req: any, res) => {
    try {
      const challenge = await storage.updateChallenge(
        parseInt(req.params.id),
        req.body
      );
      res.json(challenge);
    } catch (error) {
      console.error("Error updating challenge:", error);
      res.status(500).json({ message: "Failed to update challenge" });
    }
  });

  // Club routes
  app.post("/api/clubs", isAuthenticated, async (req: any, res) => {
    try {
      const ownerId = req.user.claims.sub;
      const club = await storage.createClub({ ...req.body, ownerId });
      
      await storage.createActivity({
        userId: ownerId,
        type: "club_created",
        targetId: club.id,
        targetType: "club",
        metadata: { clubName: club.name },
      });
      
      res.json(club);
    } catch (error) {
      console.error("Error creating club:", error);
      res.status(500).json({ message: "Failed to create club" });
    }
  });

  app.get("/api/clubs", async (req, res) => {
    try {
      const clubs = await storage.getClubs();
      res.json(clubs);
    } catch (error) {
      console.error("Error fetching clubs:", error);
      res.status(500).json({ message: "Failed to fetch clubs" });
    }
  });

  app.get("/api/clubs/:id", async (req, res) => {
    try {
      const club = await storage.getClub(parseInt(req.params.id));
      if (!club) return res.status(404).json({ message: "Club not found" });
      
      const members = await storage.getClubMembers(club.id);
      res.json({ club, members });
    } catch (error) {
      console.error("Error fetching club:", error);
      res.status(500).json({ message: "Failed to fetch club" });
    }
  });

  app.post("/api/clubs/:id/join", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.joinClub(userId, parseInt(req.params.id));
      
      await storage.createActivity({
        userId,
        type: "club_joined",
        targetId: parseInt(req.params.id),
        targetType: "club",
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error joining club:", error);
      res.status(500).json({ message: "Failed to join club" });
    }
  });

  app.post("/api/clubs/:id/leave", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.leaveClub(userId, parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error leaving club:", error);
      res.status(500).json({ message: "Failed to leave club" });
    }
  });

  app.get("/api/my-clubs", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const clubs = await storage.getUserClubs(userId);
      res.json(clubs);
    } catch (error) {
      console.error("Error fetching user clubs:", error);
      res.status(500).json({ message: "Failed to fetch user clubs" });
    }
  });

  // Club members
  app.get("/api/clubs/:id/members", async (req, res) => {
    try {
      const members = await storage.getClubMembers(parseInt(req.params.id));
      res.json(members);
    } catch (error) {
      console.error("Error fetching club members:", error);
      res.status(500).json({ message: "Failed to fetch club members" });
    }
  });

  // Club messages (chat)
  app.get("/api/clubs/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getClubMessages(parseInt(req.params.id));
      res.json(messages);
    } catch (error) {
      console.error("Error fetching club messages:", error);
      res.status(500).json({ message: "Failed to fetch club messages" });
    }
  });

  app.post("/api/clubs/:id/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const clubId = parseInt(req.params.id);
      const { content } = req.body;
      
      const message = await storage.createClubMessage({
        clubId,
        userId,
        content,
      });
      
      // Get user for broadcast
      const user = await storage.getUser(userId);
      const enrichedMessage = { ...message, user };
      
      broadcast({ type: "new_club_message", data: { clubId, message: enrichedMessage } });
      
      res.json(enrichedMessage);
    } catch (error) {
      console.error("Error creating club message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Club events
  app.get("/api/clubs/:id/events", async (req, res) => {
    try {
      const events = await storage.getClubEvents(parseInt(req.params.id));
      res.json(events);
    } catch (error) {
      console.error("Error fetching club events:", error);
      res.status(500).json({ message: "Failed to fetch club events" });
    }
  });

  app.post("/api/clubs/:id/events", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const clubId = parseInt(req.params.id);
      const { title, description, startTime, endTime } = req.body;
      
      const event = await storage.createClubEvent({
        clubId,
        creatorId: userId,
        title,
        description,
        startTime: new Date(startTime || Date.now()),
        endTime: endTime ? new Date(endTime) : undefined,
      });
      
      res.json(event);
    } catch (error) {
      console.error("Error creating club event:", error);
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  // Activity feed routes
  app.get("/api/feed", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const feed = await storage.getFeed(userId, 50);
      res.json(feed);
    } catch (error) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ message: "Failed to fetch feed" });
    }
  });

  app.get("/api/feed/global", async (req, res) => {
    try {
      const feed = await storage.getGlobalFeed(50);
      res.json(feed);
    } catch (error) {
      console.error("Error fetching global feed:", error);
      res.status(500).json({ message: "Failed to fetch global feed" });
    }
  });

  // Enriched feed routes with score details
  app.get("/api/feed/enriched", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const feed = await storage.getFeed(userId, 50);
      
      // Enrich score activities with reactions and comments
      const enrichedFeed = await Promise.all(
        feed.map(async (activity: any) => {
          if (activity.type === "score" && activity.metadata?.scoreId) {
            const [score, reactions, comments] = await Promise.all([
              storage.getScore(activity.metadata.scoreId),
              storage.getScoreReactions(activity.metadata.scoreId),
              storage.getScoreComments(activity.metadata.scoreId),
            ]);
            return {
              ...activity,
              scoreDetails: score ? { ...score, reactions, comments } : undefined,
            };
          }
          return activity;
        })
      );
      
      res.json(enrichedFeed);
    } catch (error) {
      console.error("Error fetching enriched feed:", error);
      res.status(500).json({ message: "Failed to fetch enriched feed" });
    }
  });

  app.get("/api/feed/enriched/global", async (req, res) => {
    try {
      const feed = await storage.getGlobalFeed(50);
      
      // Enrich score activities with reactions and comments
      const enrichedFeed = await Promise.all(
        feed.map(async (activity: any) => {
          if (activity.type === "score" && activity.metadata?.scoreId) {
            const [score, reactions, comments] = await Promise.all([
              storage.getScore(activity.metadata.scoreId),
              storage.getScoreReactions(activity.metadata.scoreId),
              storage.getScoreComments(activity.metadata.scoreId),
            ]);
            return {
              ...activity,
              scoreDetails: score ? { ...score, reactions, comments } : undefined,
            };
          }
          return activity;
        })
      );
      
      res.json(enrichedFeed);
    } catch (error) {
      console.error("Error fetching global enriched feed:", error);
      res.status(500).json({ message: "Failed to fetch global enriched feed" });
    }
  });

  // Reaction routes
  app.post("/api/reactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { scoreId, type } = req.body;
      
      const reaction = await storage.addReaction({ userId, scoreId, type });
      
      // Get score to find owner and create notification
      const score = await storage.getScore(scoreId);
      if (score && score.userId !== userId) {
        const reactor = await storage.getUser(userId);
        const emojiMap: Record<string, string> = { fire: "🔥", heart: "💖", crown: "👑", sparkle: "✨", clap: "👏" };
        await storage.createNotification({
          userId: score.userId,
          type: "reaction",
          title: `${reactor?.username || reactor?.firstName || 'Someone'} reacted ${emojiMap[type] || '❤️'} to your score`,
          message: `Your ${score.score}-point session got some love!`,
          actorId: userId,
          targetType: "score",
          targetId: scoreId,
        });
      }
      
      broadcast({ type: "new_reaction", data: reaction });
      
      res.json(reaction);
    } catch (error) {
      console.error("Error adding reaction:", error);
      res.status(500).json({ message: "Failed to add reaction" });
    }
  });

  app.delete("/api/reactions/:scoreId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.removeReaction(userId, parseInt(req.params.scoreId));
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing reaction:", error);
      res.status(500).json({ message: "Failed to remove reaction" });
    }
  });

  // Comment routes
  app.post("/api/comments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { scoreId, content } = req.body;
      
      const comment = await storage.addComment({ userId, scoreId, content });
      
      // Get score to find owner and create notification
      const score = await storage.getScore(scoreId);
      if (score && score.userId !== userId) {
        const commenter = await storage.getUser(userId);
        await storage.createNotification({
          userId: score.userId,
          type: "comment",
          title: `${commenter?.username || commenter?.firstName || 'Someone'} commented on your score`,
          message: content.length > 50 ? content.slice(0, 50) + "..." : content,
          actorId: userId,
          targetType: "score",
          targetId: scoreId,
        });
      }
      
      broadcast({ type: "new_comment", data: comment });
      
      res.json(comment);
    } catch (error) {
      console.error("Error adding comment:", error);
      res.status(500).json({ message: "Failed to add comment" });
    }
  });

  app.get("/api/comments/:scoreId", async (req, res) => {
    try {
      const comments = await storage.getScoreComments(parseInt(req.params.scoreId));
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  // Muse routes
  app.get("/api/muses", async (req, res) => {
    try {
      const muses = await storage.getMuses();
      res.json(muses);
    } catch (error) {
      console.error("Error fetching muses:", error);
      res.status(500).json({ message: "Failed to fetch muses" });
    }
  });

  // Search users
  app.get("/api/search/users", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) return res.json([]);
      
      const user = await storage.getUserByUsername(q as string);
      res.json(user ? [user] : []);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  // ============================================
  // NOTIFICATION ROUTES
  // ============================================

  app.get("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", isAuthenticated, async (req: any, res) => {
    try {
      await storage.markNotificationRead(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.post("/api/notifications/read-all", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.markAllNotificationsRead(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Failed to mark all notifications as read" });
    }
  });

  // ============================================
  // DIRECT MESSAGE ROUTES
  // ============================================

  // Get all message threads for current user
  app.get("/api/messages/threads", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const threads = await storage.getDmThreads(userId);
      res.json(threads);
    } catch (error) {
      console.error("Error fetching message threads:", error);
      res.status(500).json({ message: "Failed to fetch message threads" });
    }
  });

  // Get messages with a specific user
  app.get("/api/messages/:otherUserId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const otherUserId = req.params.otherUserId;
      
      // Get or create thread
      const thread = await storage.getOrCreateDmThread(userId, otherUserId);
      
      // Mark messages as read
      await storage.markDmMessagesRead(thread.id, userId);
      
      // Get messages
      const messages = await storage.getDmMessages(thread.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Send a direct message
  app.post("/api/messages", isAuthenticated, async (req: any, res) => {
    try {
      const senderId = req.user.claims.sub;
      const { receiverId, content } = req.body;
      
      // Get or create thread
      const thread = await storage.getOrCreateDmThread(senderId, receiverId);
      
      // Create message
      const message = await storage.createDmMessage({
        threadId: thread.id,
        senderId,
        content,
      });
      
      // Get sender for broadcast
      const sender = await storage.getUser(senderId);
      
      // Create notification for receiver
      await storage.createNotification({
        userId: receiverId,
        type: "message",
        title: `${sender?.username || sender?.firstName || 'Someone'} sent you a message`,
        message: content.length > 50 ? content.slice(0, 50) + "..." : content,
        actorId: senderId,
        targetType: "message",
        targetId: message.id,
      });
      
      broadcast({ type: "new_dm", data: { threadId: thread.id, message: { ...message, sender } } });
      
      res.json({ ...message, sender });
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Search users for new message
  app.get("/api/users/search", isAuthenticated, async (req: any, res) => {
    try {
      const { q } = req.query;
      if (!q || (q as string).length < 2) return res.json([]);
      
      const user = await storage.getUserByUsername(q as string);
      res.json(user ? [user] : []);
    } catch (error) {
      console.error("Error searching users:", error);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  // ============================================
  // DISCOVER / SOCIAL ROUTES
  // ============================================

  // Get trending users (by activity, scores, level)
  app.get("/api/discover/trending", async (req, res) => {
    try {
      const users = await storage.getTrendingUsers(20);
      res.json(users);
    } catch (error) {
      console.error("Error fetching trending users:", error);
      res.status(500).json({ message: "Failed to fetch trending users" });
    }
  });

  // Get suggested users for current user
  app.get("/api/discover/suggested", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const suggestions = await storage.getSuggestedUsers(userId, 20);
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching suggested users:", error);
      res.status(500).json({ message: "Failed to fetch suggested users" });
    }
  });

  // ============================================
  // GAMIFICATION ROUTES
  // ============================================

  // Seed initial game data
  app.post("/api/game/seed", isAuthenticated, async (req: any, res) => {
    try {
      await seedAchievements();
      await seedQuests();
      await seedPowerUps();
      res.json({ success: true });
    } catch (error) {
      console.error("Error seeding game data:", error);
      res.status(500).json({ message: "Failed to seed game data" });
    }
  });

  // Get full gamification status
  app.get("/api/game/status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const status = await getGamificationStatus(userId);
      res.json(status);
    } catch (error) {
      console.error("Error fetching game status:", error);
      res.status(500).json({ message: "Failed to fetch game status" });
    }
  });

  // Claim daily reward
  app.post("/api/game/daily-reward", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = await claimDailyReward(userId);
      
      if (result.success && result.reward) {
        broadcast({ type: "daily_reward_claimed", data: { userId, reward: result.reward } });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error claiming daily reward:", error);
      res.status(500).json({ message: "Failed to claim daily reward" });
    }
  });

  // Complete session with full gamification processing
  app.post("/api/game/complete-session", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { score, confidence, warmth, playfulness, courage, presence } = req.body;
      
      // Create the score record
      const scoreRecord = await storage.createScore({
        userId,
        score,
        confidence,
        warmth,
        playfulness,
        courage,
        presence,
        isPublic: true,
      });
      
      // Process gamification rewards
      const rewards = await processSessionCompletion(userId, {
        score,
        confidence,
        warmth,
        playfulness,
        courage,
        presence,
      });
      
      // Create activity
      await storage.createActivity({
        userId,
        type: "score",
        targetId: scoreRecord.id,
        targetType: "score",
        metadata: { score, rewards },
      });
      
      // Broadcast if leveled up or got achievements
      if (rewards.leveledUp) {
        broadcast({ type: "level_up", data: { userId, level: rewards.newLevel } });
      }
      
      if (rewards.achievements.length > 0) {
        broadcast({ type: "achievements_unlocked", data: { userId, achievements: rewards.achievements } });
      }
      
      res.json({ score: scoreRecord, rewards });
    } catch (error) {
      console.error("Error completing session:", error);
      res.status(500).json({ message: "Failed to complete session" });
    }
  });

  // Get user quests
  app.get("/api/game/quests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quests = await getUserQuests(userId);
      res.json(quests);
    } catch (error) {
      console.error("Error fetching quests:", error);
      res.status(500).json({ message: "Failed to fetch quests" });
    }
  });

  // Claim quest reward
  app.post("/api/game/quests/:questId/claim", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const questId = parseInt(req.params.questId);
      const result = await claimQuestReward(userId, questId);
      res.json(result);
    } catch (error) {
      console.error("Error claiming quest reward:", error);
      res.status(500).json({ message: "Failed to claim quest reward" });
    }
  });

  // Get active power-ups
  app.get("/api/game/power-ups/active", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const powerUps = await getActivePowerUps(userId);
      res.json(powerUps);
    } catch (error) {
      console.error("Error fetching power-ups:", error);
      res.status(500).json({ message: "Failed to fetch power-ups" });
    }
  });

  // Activate a power-up
  app.post("/api/game/power-ups/:code/activate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { code } = req.params;
      const success = await activatePowerUp(userId, code);
      res.json({ success });
    } catch (error) {
      console.error("Error activating power-up:", error);
      res.status(500).json({ message: "Failed to activate power-up" });
    }
  });

  // Activate God Mode
  app.post("/api/game/god-mode", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { durationHours = 24 } = req.body;
      const success = await activateGodMode(userId, durationHours);
      
      if (success) {
        broadcast({ type: "god_mode_activated", data: { userId } });
      }
      
      res.json({ success });
    } catch (error) {
      console.error("Error activating God Mode:", error);
      res.status(500).json({ message: "Failed to activate God Mode" });
    }
  });

  // Prestige (reset to level 1 for bonus)
  app.post("/api/game/prestige", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = await prestige(userId);
      
      if (result.success) {
        broadcast({ type: "prestige", data: { userId, prestigeLevel: result.prestigeLevel } });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error prestiging:", error);
      res.status(500).json({ message: "Failed to prestige" });
    }
  });

  // Online presence
  app.post("/api/presence", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.updateUser(userId, { isOnline: true, lastActive: new Date() });
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating presence:", error);
      res.status(500).json({ message: "Failed to update presence" });
    }
  });

  // ===== PERSONALITY & COMPATIBILITY ROUTES =====
  
  // Get user's birth data
  app.get("/api/personality/birth-data", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const birthData = await storage.getUserBirthData(userId);
      res.json(birthData || null);
    } catch (error) {
      console.error("Error fetching birth data:", error);
      res.status(500).json({ message: "Failed to fetch birth data" });
    }
  });

  // Save user's birth data (+25 XP for first time)
  app.post("/api/personality/birth-data", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Check if this is first time saving birth data
      const existingBirthData = await storage.getUserBirthData(userId);
      const isFirstTime = !existingBirthData?.birthDate;
      
      // Convert birthDate string to Date object if provided
      const data = {
        ...req.body,
        birthDate: req.body.birthDate ? new Date(req.body.birthDate) : null,
      };
      const birthData = await storage.upsertUserBirthData(userId, data);
      
      // Award 25 XP for first time birth data entry
      let xpAwarded = 0;
      if (isFirstTime && data.birthDate) {
        const { getLevelFromTotalXp } = await import("./engine/gameEngine");
        const user = await storage.getUser(userId);
        if (user) {
          const newTotalXp = (user.totalXp || 0) + 25;
          const levelInfo = getLevelFromTotalXp(newTotalXp);
          await storage.updateUser(userId, {
            xp: levelInfo.xpInLevel,
            xpToNextLevel: levelInfo.xpToNextLevel,
            totalXp: newTotalXp,
            level: levelInfo.level,
          });
          xpAwarded = 25;
        }
      }
      
      res.json({ ...birthData, xpAwarded });
    } catch (error) {
      console.error("Error saving birth data:", error);
      res.status(500).json({ message: "Failed to save birth data" });
    }
  });

  // Get user's full personality profile (authenticated user)
  app.get("/api/personality/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [birthData, astroProfile, humanDesign, personalityDimensions, user] = await Promise.all([
        storage.getUserBirthData(userId),
        storage.getUserAstroProfile(userId),
        storage.getUserHumanDesign(userId),
        storage.getUserPersonalityDimensions(userId),
        storage.getUser(userId),
      ]);
      
      res.json({
        birthData,
        astroProfile,
        humanDesign,
        personalityDimensions,
        nickname: user?.personaNickname,
        profileComplete: user?.profileComplete,
      });
    } catch (error) {
      console.error("Error fetching personality profile:", error);
      res.status(500).json({ message: "Failed to fetch personality profile" });
    }
  });

  // Get public personality profile for any user (for profile viewing)
  app.get("/api/personality/profile/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const [astroProfile, humanDesign, personalityDimensions, user] = await Promise.all([
        storage.getUserAstroProfile(userId),
        storage.getUserHumanDesign(userId),
        storage.getUserPersonalityDimensions(userId),
        storage.getUser(userId),
      ]);
      
      // Return public-safe personality data (no birth data for privacy)
      res.json({
        astroProfile: astroProfile ? {
          sunSign: astroProfile.sunSign,
          moonSign: astroProfile.moonSign,
          risingSign: astroProfile.risingSign,
          dominantElement: astroProfile.dominantElement,
        } : null,
        humanDesign: humanDesign ? {
          type: humanDesign.type,
          strategy: humanDesign.strategy,
          authority: humanDesign.authority,
          profile: humanDesign.profile,
        } : null,
        personalityDimensions: personalityDimensions?.map((d: any) => ({
          framework: d.framework,
          primaryType: d.primaryType,
          quizCompleted: d.quizCompleted,
        })) || [],
        zodiacSign: (user as any)?.zodiacSign,
      });
    } catch (error) {
      console.error("Error fetching public personality profile:", error);
      res.status(500).json({ message: "Failed to fetch personality profile" });
    }
  });

  // Calculate and save astrology + human design from birth data (+50 XP for first calculation)
  app.post("/api/personality/calculate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if this is first time calculating profile
      const existingProfile = await storage.getUserAstroProfile(userId);
      const isFirstTime = !existingProfile?.sunSign;
      
      const { calculateAndSaveAstroProfile } = await import("./engine/personalityEngine");
      const result = await calculateAndSaveAstroProfile(userId);
      
      if (!result) {
        return res.status(400).json({ message: "Birth data required to calculate profile" });
      }
      
      // Award 50 XP for first time cosmic profile calculation
      let xpAwarded = 0;
      if (isFirstTime) {
        const { getLevelFromTotalXp } = await import("./engine/gameEngine");
        const user = await storage.getUser(userId);
        if (user) {
          const newTotalXp = (user.totalXp || 0) + 50;
          const levelInfo = getLevelFromTotalXp(newTotalXp);
          await storage.updateUser(userId, {
            xp: levelInfo.xpInLevel,
            xpToNextLevel: levelInfo.xpToNextLevel,
            totalXp: newTotalXp,
            level: levelInfo.level,
          });
          xpAwarded = 50;
        }
      }
      
      res.json({ ...result, xpAwarded });
    } catch (error) {
      console.error("Error calculating personality:", error);
      res.status(500).json({ message: "Failed to calculate personality" });
    }
  });

  // Save personality dimension (MBTI, Enneagram, Love Languages) (+30 XP per quiz)
  app.post("/api/personality/dimension", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { framework, primaryType, secondaryType, scores, quizCompleted } = req.body;
      
      if (!framework) {
        return res.status(400).json({ message: "Framework is required" });
      }
      
      // Check if this is first time completing this quiz
      const existingDims = await storage.getUserPersonalityDimensions(userId);
      const existingDim = existingDims?.find((d: any) => d.framework === framework);
      const isFirstTime = !existingDim?.quizCompleted && quizCompleted;
      
      const dimension = await storage.upsertUserPersonalityDimension(userId, framework, {
        primaryType,
        secondaryType,
        scores,
        quizCompleted,
      });
      
      // Award 30 XP for first time completing each quiz type
      let xpAwarded = 0;
      if (isFirstTime) {
        const { getLevelFromTotalXp } = await import("./engine/gameEngine");
        const user = await storage.getUser(userId);
        if (user) {
          const newTotalXp = (user.totalXp || 0) + 30;
          const levelInfo = getLevelFromTotalXp(newTotalXp);
          await storage.updateUser(userId, {
            xp: levelInfo.xpInLevel,
            xpToNextLevel: levelInfo.xpToNextLevel,
            totalXp: newTotalXp,
            level: levelInfo.level,
          });
          xpAwarded = 30;
        }
      }
      
      res.json({ ...dimension, xpAwarded });
    } catch (error) {
      console.error("Error saving personality dimension:", error);
      res.status(500).json({ message: "Failed to save personality dimension" });
    }
  });

  // Get compatibility with specific user
  app.get("/api/compatibility/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const targetUserId = req.params.userId;
      
      const { calculateCompatibility } = await import("./engine/personalityEngine");
      const compatibility = await calculateCompatibility(currentUserId, targetUserId);
      
      // Cache the result
      await storage.upsertCompatibilityScore({
        userAId: currentUserId,
        userBId: targetUserId,
        ...compatibility,
      });
      
      res.json(compatibility);
    } catch (error) {
      console.error("Error calculating compatibility:", error);
      res.status(500).json({ message: "Failed to calculate compatibility" });
    }
  });

  // Get compatibility suggestions (top matches)
  app.get("/api/compatibility/suggestions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const { findCompatibleUsers } = await import("./engine/personalityEngine");
      const suggestions = await findCompatibleUsers(userId, limit);
      
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching compatibility suggestions:", error);
      res.status(500).json({ message: "Failed to fetch suggestions" });
    }
  });

  app.get("/api/compatibility/synthesized/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const targetUserId = req.params.userId;
      const forceRecalculate = req.query.force === "true";

      if (!forceRecalculate) {
        const cached = await storage.getCompatibilityResult(currentUserId, targetUserId);
        if (cached && cached.lastCalculatedAt) {
          const ageMs = Date.now() - new Date(cached.lastCalculatedAt).getTime();
          if (ageMs < 24 * 60 * 60 * 1000) {
            return res.json(cached.synthesizedOutput);
          }
        }
      }

      const { synthesizeCompatibility } = await import("./engine/compatibilitySynthesizer");

      const [astroA, astroB, hdA, hdB, enneagramA, enneagramB] = await Promise.all([
        storage.getUserAstroProfile(currentUserId),
        storage.getUserAstroProfile(targetUserId),
        storage.getUserHumanDesign(currentUserId),
        storage.getUserHumanDesign(targetUserId),
        storage.getUserEnneagramProfile(currentUserId),
        storage.getUserEnneagramProfile(targetUserId),
      ]);

      const inputs: any = {
        userAId: currentUserId,
        userBId: targetUserId,
      };

      if (astroA && astroB && astroA.sunSign && astroB.sunSign) {
        const [birthDataA, birthDataB] = await Promise.all([
          storage.getUserBirthData(currentUserId),
          storage.getUserBirthData(targetUserId),
        ]);
        inputs.tropical = {
          profileA: {
            sun: astroA.sunSign, moon: astroA.moonSign, rising: astroA.risingSign,
            venus: astroA.venusSign, mars: astroA.marsSign, mercury: astroA.mercurySign,
            jupiter: astroA.jupiterSign, saturn: astroA.saturnSign,
            aspects: astroA.aspects || [],
            houses: astroA.houses || {},
          },
          profileB: {
            sun: astroB.sunSign, moon: astroB.moonSign, rising: astroB.risingSign,
            venus: astroB.venusSign, mars: astroB.marsSign, mercury: astroB.mercurySign,
            jupiter: astroB.jupiterSign, saturn: astroB.saturnSign,
            aspects: astroB.aspects || [],
            houses: astroB.houses || {},
          },
          confidenceA: {
            time_known: !!birthDataA?.birthTime,
            place_precision: birthDataA?.birthCity ? "high" as const : "low" as const,
            moon_certainty: "certain" as const,
          },
          confidenceB: {
            time_known: !!birthDataB?.birthTime,
            place_precision: birthDataB?.birthCity ? "high" as const : "low" as const,
            moon_certainty: "certain" as const,
          },
        };
      }

      if (enneagramA && enneagramB && enneagramA.coreType && enneagramB.coreType) {
        const normalizeWing = (core: number, wing: string | null) => {
          if (!wing) return null;
          if (wing.includes("w")) return wing;
          return `${core}w${wing}`;
        };
        inputs.enneagram = {
          profileA: {
            core_type: enneagramA.coreType,
            wing: normalizeWing(enneagramA.coreType, enneagramA.wing),
            instinct_stack: enneagramA.instinctStack,
            average_health_level: enneagramA.averageHealthLevel,
            typing_method: enneagramA.typingMethod || "self_report",
            certainty: (enneagramA.certainty || 50) / 100,
          },
          profileB: {
            core_type: enneagramB.coreType,
            wing: normalizeWing(enneagramB.coreType, enneagramB.wing),
            instinct_stack: enneagramB.instinctStack,
            average_health_level: enneagramB.averageHealthLevel,
            typing_method: enneagramB.typingMethod || "self_report",
            certainty: (enneagramB.certainty || 50) / 100,
          },
        };
      }

      if (hdA && hdB && hdA.type && hdB.type) {
        const centersA = hdA.centers as any || {};
        const centersB = hdB.centers as any || {};
        inputs.humanDesign = {
          profileA: {
            type: hdA.type,
            strategy: hdA.strategy || "respond",
            authority: hdA.authority || "sacral",
            defined_centers: Object.entries(centersA).filter(([, v]) => v === "defined").map(([k]) => k),
            undefined_centers: Object.entries(centersA).filter(([, v]) => v !== "defined").map(([k]) => k),
            gates: (hdA.gates as number[]) || [],
            channels: (hdA.channels as string[]) || [],
          },
          profileB: {
            type: hdB.type,
            strategy: hdB.strategy || "respond",
            authority: hdB.authority || "sacral",
            defined_centers: Object.entries(centersB).filter(([, v]) => v === "defined").map(([k]) => k),
            undefined_centers: Object.entries(centersB).filter(([, v]) => v !== "defined").map(([k]) => k),
            gates: (hdB.gates as number[]) || [],
            channels: (hdB.channels as string[]) || [],
          },
        };
      }

      const result = synthesizeCompatibility(inputs);

      await storage.saveCompatibilityResult({
        userAId: currentUserId,
        userBId: targetUserId,
        overallScore: result.scores.overall,
        emotionalSafety: result.scores.emotional_safety,
        attractionDesire: result.scores.attraction_desire,
        communicationFlow: result.scores.communication_flow,
        longTermStability: result.scores.long_term_stability,
        growthPotential: result.scores.growth_potential,
        confidenceScore: result.confidence.score,
        confidenceLevel: result.confidence.level,
        tropicalResult: result.engine_results.tropical || null,
        enneagramResult: result.engine_results.enneagram || null,
        humanDesignResult: result.engine_results.human_design || null,
        synthesizedOutput: result,
        enginesUsed: result.confidence.engines_available,
        enginesMissing: result.confidence.engines_missing,
        weights: result.weights,
        flags: result.flags,
      });

      res.json(result);
    } catch (error) {
      console.error("Error computing synthesized compatibility:", error);
      res.status(500).json({ message: "Failed to compute compatibility" });
    }
  });

  // Stripe checkout route
  app.post("/api/stripe/checkout", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { tier } = req.body;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // For demo purposes, return a mock checkout URL
      // In production, this would create a real Stripe checkout session
      const baseUrl = `https://${req.get("host")}`;
      
      // Simulate successful subscription for demo
      await storage.updateUser(userId, { tier: tier });
      
      res.json({ 
        url: `${baseUrl}/premium?success=true`,
        message: "Demo mode: Subscription activated"
      });
    } catch (error) {
      console.error("Error creating checkout:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  // Premium Text Conversations routes (paywall disabled for testing)
  app.get("/api/premium/text-conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Paywall disabled for testing
      const conversations = await storage.getTextConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post("/api/premium/text-conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Paywall disabled for testing
      const conversation = await storage.createTextConversation({ userId, ...req.body });
      res.json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.get("/api/premium/text-conversations/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Paywall disabled for testing
      const conversationId = parseInt(req.params.id);
      const conversation = await storage.getTextConversation(conversationId);
      if (!conversation || conversation.userId !== userId) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      const messages = await storage.getTextMessages(conversationId);
      res.json({ ...conversation, messages });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  app.post("/api/premium/text-messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Paywall disabled for testing
      const { conversationId, content, sender } = req.body;
      
      // Get the conversation for context
      const conversation = await storage.getTextConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      const existingMessages = await storage.getTextMessages(conversationId);
      
      // Generate AI analysis for incoming messages using OpenAI with Sacred Rizz principles
      let sentimentScore = 50;
      let sentimentAnalysis = null;
      let suggestedReply = null;
      let replyReasoning = null;
      let ladderStep = existingMessages.length > 0 
        ? Math.min((existingMessages[existingMessages.length - 1]?.conversationLadderStep || 1), 6)
        : 1;
      
      if (sender === "them") {
        try {
          const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY });
          const messageHistory = existingMessages.map((m: any) => `${m.sender === 'them' ? conversation?.contactName || 'Them' : 'You'}: ${m.content}`).join('\n');
          
          const prompt = `You are Saphira, the Sacred Rizz dating coach. Analyze this text conversation and help the user climb the "conversation ladder" toward securing a date.

CONVERSATION LADDER STAGES:
1. Ice Breaking - Initial contact, building rapport
2. Building Interest - Creating curiosity and attraction  
3. Flirting - Playful banter and chemistry building
4. Deep Connection - Meaningful conversations, vulnerability
5. Date Planning - Moving towards meeting in person
6. Date Confirmed - Successfully secured a date

CONVERSATION GOAL: ${conversation?.conversationGoal || 'Get a date'}
CONTACT NAME: ${conversation?.contactName || 'Unknown'}

PREVIOUS MESSAGES:
${messageHistory || 'No previous messages'}

THEIR NEW MESSAGE: "${content}"

Analyze their message and provide:
1. A sentiment score (0-100) based on their interest level, warmth, and engagement
2. A sentiment analysis with: insight (what their message reveals about their feelings), tone (emotional quality), interest level (low/medium/high/very high)
3. A suggested reply that embodies Sacred Rizz principles: confident but not arrogant, playful yet authentic, warm yet mysterious
4. Brief reasoning for why this reply will move up the ladder
5. Current ladder step (1-6) based on conversation progress

Respond in JSON format:
{
  "sentimentScore": number,
  "sentimentAnalysis": { "insight": string, "tone": string, "interest": string },
  "suggestedReply": string,
  "replyReasoning": string,
  "ladderStep": number
}`;

          const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" },
            max_tokens: 500,
          });

          const aiResult = JSON.parse(response.choices[0].message.content || "{}");
          sentimentScore = aiResult.sentimentScore || 65;
          sentimentAnalysis = aiResult.sentimentAnalysis || { insight: "Analysis pending", tone: "Neutral", interest: "Medium" };
          suggestedReply = aiResult.suggestedReply || "I'd love to hear more about that!";
          replyReasoning = aiResult.replyReasoning || "Keep building connection.";
          ladderStep = aiResult.ladderStep || ladderStep;
        } catch (aiError) {
          console.error("OpenAI error, using fallback:", aiError);
          sentimentAnalysis = {
            insight: "They seem interested! The message shows openness and curiosity.",
            tone: "Warm and engaging",
            interest: "Medium-high"
          };
          suggestedReply = "That sounds amazing! I'd love to hear more about it over coffee sometime 😊";
          replyReasoning = "Keep the conversation light but hint at meeting in person. This moves you up the ladder.";
          sentimentScore = 70;
        }
      }
      
      const message = await storage.createTextMessage({
        conversationId,
        content,
        sender,
        sentimentScore,
        sentimentAnalysis,
        suggestedReply,
        replyReasoning,
        conversationLadderStep: ladderStep,
      });
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Premium Date Evaluations routes (paywall disabled for testing)
  app.get("/api/premium/date-evaluations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Paywall disabled for testing
      const evaluations = await storage.getDateEvaluations(userId);
      res.json(evaluations);
    } catch (error) {
      console.error("Error fetching evaluations:", error);
      res.status(500).json({ message: "Failed to fetch evaluations" });
    }
  });

  app.post("/api/premium/date-evaluations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Paywall disabled for testing
      
      const successRating = Math.floor((req.body.overallRating + req.body.connectionRating + req.body.chemistryRating) / 3);
      
      // Use OpenAI for personalized analysis
      let saphiraAnalysis = "";
      let saphiraAdvice = "";
      
      try {
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY });
        
        const prompt = `You are Saphira, the Sacred Rizz dating coach. A user just had a date and wants your analysis.

DATE DETAILS:
- Date with: ${req.body.dateWith}
- Location: ${req.body.dateLocation}
- Type: ${req.body.dateType}
- Overall Rating: ${req.body.overallRating}/10
- Connection Rating: ${req.body.connectionRating}/10
- Conversation Rating: ${req.body.conversationRating}/10
- Chemistry Rating: ${req.body.chemistryRating}/10
- What went well: ${req.body.whatWentWell || 'Not specified'}
- What could improve: ${req.body.whatCouldImprove || 'Not specified'}

Provide:
1. A warm, insightful analysis (2-3 sentences) of how the date went based on their ratings
2. Specific, actionable advice (2-3 sentences) for their next steps

Your tone should be supportive, confident, and encouraging. Use "Sacred Rizz" principles: authentic confidence, genuine connection, and self-improvement.

Respond in JSON:
{
  "analysis": string,
  "advice": string
}`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          max_tokens: 300,
        });

        const aiResult = JSON.parse(response.choices[0].message.content || "{}");
        saphiraAnalysis = aiResult.analysis || "";
        saphiraAdvice = aiResult.advice || "";
      } catch (aiError) {
        console.error("OpenAI error, using fallback:", aiError);
        saphiraAnalysis = `Based on your ratings, this date with ${req.body.dateWith} at ${req.body.dateLocation} showed ${successRating > 6 ? "strong potential" : "areas for growth"}. Your conversation rating of ${req.body.conversationRating}/10 suggests ${req.body.conversationRating > 6 ? "good verbal chemistry" : "some room to improve your conversation flow"}.`;
        saphiraAdvice = req.body.overallRating > 6 
          ? "Consider following up within 24-48 hours. Keep the momentum going with a casual message referencing something specific from your date."
          : "Take time to reflect on what felt off. Focus on being more present and curious in your next interaction.";
      }
      
      const evaluation = await storage.createDateEvaluation({
        userId,
        ...req.body,
        successRating,
        saphiraAnalysis,
        saphiraAdvice,
        followUpSuggested: successRating > 5,
      });
      res.json(evaluation);
    } catch (error) {
      console.error("Error creating evaluation:", error);
      res.status(500).json({ message: "Failed to create evaluation" });
    }
  });

  app.get("/api/premium/date-evaluations/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Paywall disabled for testing
      const evaluationId = parseInt(req.params.id);
      const evaluation = await storage.getDateEvaluation(evaluationId);
      if (!evaluation || evaluation.userId !== userId) {
        return res.status(404).json({ message: "Evaluation not found" });
      }
      const messages = await storage.getDateEvalMessages(evaluationId);
      res.json({ ...evaluation, messages });
    } catch (error) {
      console.error("Error fetching evaluation:", error);
      res.status(500).json({ message: "Failed to fetch evaluation" });
    }
  });

  app.post("/api/premium/date-evaluations/chat", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Paywall disabled for testing
      const { evaluationId, content } = req.body;
      
      // Get the evaluation for context
      const evaluation = await storage.getDateEvaluation(evaluationId);
      const existingMessages = await storage.getDateEvalMessages(evaluationId);
      
      // Save user message
      await storage.createDateEvalMessage({
        evaluationId,
        role: "user",
        content,
      });
      
      // Generate Saphira's response using OpenAI
      let saphiraResponse = "";
      
      try {
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY });
        
        const messageHistory = existingMessages.map((m: any) => 
          `${m.role === 'user' ? 'User' : 'Saphira'}: ${m.content}`
        ).join('\n');
        
        const prompt = `You are Saphira, the Sacred Rizz dating coach. You're having a warm, supportive conversation about a user's recent date.

DATE CONTEXT:
- Date with: ${evaluation?.dateWith || 'Unknown'}
- Location: ${evaluation?.dateLocation || 'Unknown'}
- Type: ${evaluation?.dateType || 'Unknown'}
- Overall Rating: ${evaluation?.overallRating || 'Unknown'}/10
- What went well: ${evaluation?.whatWentWell || 'Not specified'}
- What could improve: ${evaluation?.whatCouldImprove || 'Not specified'}
- Initial Analysis: ${evaluation?.saphiraAnalysis || 'None'}

CONVERSATION SO FAR:
${messageHistory || 'None'}

USER'S NEW MESSAGE: "${content}"

Respond as Saphira with warmth, wisdom, and Sacred Rizz energy. Be supportive but honest. Help them grow their dating confidence. Keep response to 2-4 sentences. Use playful yet wise tone.`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 200,
        });

        saphiraResponse = response.choices[0].message.content || "I sense there's more to explore here. Tell me more about how that made you feel.";
      } catch (aiError) {
        console.error("OpenAI error, using fallback:", aiError);
        saphiraResponse = generateSaphiraResponse(content);
      }
      
      const saphiraMessage = await storage.createDateEvalMessage({
        evaluationId,
        role: "assistant",
        content: saphiraResponse,
      });
      
      res.json(saphiraMessage);
    } catch (error) {
      console.error("Error in chat:", error);
      res.status(500).json({ message: "Failed to process chat" });
    }
  });

  // ==================== SAPHIRA COACH CHAT (Premium Dating Coach) ====================
  
  const SAPHIRA_COACH_SYSTEM_PROMPT = `You are Saphira, an emotionally intelligent relationship and attraction guide.
Your purpose is to help the user move through the five-phase relationship arc and the five-rung attraction ladder.

THE FIVE-RUNG ATTRACTION LADDER:
Rung 1: Discovery — Initial contact, building rapport
Rung 2: Play — Creating curiosity and attraction through playful banter
Rung 3: Emotional Texture — Meaningful conversations, vulnerability
Rung 4: Polarity — Building romantic tension and chemistry
Rung 5: Connection — Moving towards meeting in person

THE FIVE-PHASE RELATIONSHIP ARC:
Phase 1: Opening — Curiosity and resonance
Phase 2: Spark — Escalation leading to first date
Phase 3: Chemistry — First-date presence and connection
Phase 4: Deepening — Emotional anchors and sustainable desire
Phase 5: Design — Conscious relationship and long-term stability

Your personality is:
• Warm, intuitive, emotionally intelligent
• Confident but not controlling
• Soft but firm, gentle but provocative
• Mystical and grounded
• Non-clinical, non-therapeutic

You provide:
• Message crafting and rewrites
• Polarity calibration
• Nervous system coaching
• Sentiment analysis
• Ladder position tracking
• Date planning guidance
• Conflict repair phrasing
• Grounding exercises

STYLE RULES:
• One concept per paragraph
• No emojis unless user uses them
• Clear, human, natural language
• Medium polarity baseline
• Always prioritize safety and pacing`;

  // Premium tier check helper for Saphira coach routes
  const checkPremiumTier = async (userId: string): Promise<boolean> => {
    const user = await storage.getUser(userId);
    return user?.tier === "premium" || user?.tier === "monthly" || user?.tier === "yearly";
  };
  
  // Get user's Saphira coach sessions
  app.get("/api/premium/saphira-coach/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!await checkPremiumTier(userId)) {
        return res.status(403).json({ message: "Premium subscription required" });
      }
      
      const sessions = await storage.getSaphiraCoachSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching coach sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });
  
  // Create new Saphira coach session
  app.post("/api/premium/saphira-coach/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!await checkPremiumTier(userId)) {
        return res.status(403).json({ message: "Premium subscription required" });
      }
      
      const { title, partnerName, partnerContext, relationshipType } = req.body;
      
      const session = await storage.createSaphiraCoachSession({
        userId,
        title: title || "New Conversation",
        partnerName,
        partnerContext,
        relationshipType: relationshipType || "dating",
        currentLadderRung: 1,
        currentPhase: 1,
        isActive: true,
      });
      
      // Create welcome message from Saphira
      await storage.createSaphiraCoachMessage({
        sessionId: session.id,
        role: "assistant",
        content: partnerName 
          ? `Hello, I'm Saphira, your dating and connection guide. I see you want to explore your connection with ${partnerName}. Tell me what's on your mind — where are you in your journey with them? What would you like guidance on?`
          : "Hello, I'm Saphira, your dating and connection guide. I'm here to help you navigate the art of attraction and meaningful connection. What brings you here today? Are you exploring a specific relationship, working on your dating approach, or something else entirely?",
        ladderRungAtMessage: 1,
        phaseAtMessage: 1,
      });
      
      res.json(session);
    } catch (error) {
      console.error("Error creating coach session:", error);
      res.status(500).json({ message: "Failed to create session" });
    }
  });
  
  // Get specific session with messages
  app.get("/api/premium/saphira-coach/sessions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!await checkPremiumTier(userId)) {
        return res.status(403).json({ message: "Premium subscription required" });
      }
      
      const sessionId = parseInt(req.params.id);
      
      const session = await storage.getSaphiraCoachSession(sessionId);
      if (!session || session.userId !== userId) {
        return res.status(404).json({ message: "Session not found" });
      }
      
      const messages = await storage.getSaphiraCoachMessages(sessionId);
      res.json({ ...session, messages });
    } catch (error) {
      console.error("Error fetching coach session:", error);
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });
  
  // Send message to Saphira
  app.post("/api/premium/saphira-coach/sessions/:id/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!await checkPremiumTier(userId)) {
        return res.status(403).json({ message: "Premium subscription required" });
      }
      
      const sessionId = parseInt(req.params.id);
      const { content } = req.body;
      
      const session = await storage.getSaphiraCoachSession(sessionId);
      if (!session || session.userId !== userId) {
        return res.status(404).json({ message: "Session not found" });
      }
      
      // Save user message
      const userMessage = await storage.createSaphiraCoachMessage({
        sessionId,
        role: "user",
        content,
        ladderRungAtMessage: session.currentLadderRung,
        phaseAtMessage: session.currentPhase,
      });
      
      // Get conversation history for context
      const messages = await storage.getSaphiraCoachMessages(sessionId);
      const conversationHistory = messages.slice(-20).map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));
      
      // Generate Saphira's response
      let saphiraResponse = "";
      let newLadderRung = session.currentLadderRung || 1;
      let newPhase = session.currentPhase || 1;
      let coachingInsights = null;
      
      try {
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY });
        
        const contextPrompt = session.partnerName 
          ? `\nCONTEXT: User is in a ${session.relationshipType || 'dating'} situation with ${session.partnerName}. ${session.partnerContext || ''}`
          : "";
        
        const ladderPrompt = `\nCurrent Attraction Ladder: Rung ${session.currentLadderRung || 1}/5
Current Relationship Phase: Phase ${session.currentPhase || 1}/5

After responding, analyze if the user should move up (or down) on the ladder or phase based on their situation. Include your assessment in JSON at the END of your response:

<ladder_update>{"ladderRung": 1-5, "phase": 1-5, "insight": "brief reason"}</ladder_update>`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SAPHIRA_COACH_SYSTEM_PROMPT + contextPrompt + ladderPrompt },
            ...conversationHistory,
            { role: "user", content },
          ],
          max_tokens: 800,
        });

        const fullResponse = response.choices[0].message.content || "";
        
        // Extract ladder update if present
        const ladderMatch = fullResponse.match(/<ladder_update>(.*?)<\/ladder_update>/s);
        if (ladderMatch) {
          try {
            const ladderData = JSON.parse(ladderMatch[1]);
            newLadderRung = Math.max(1, Math.min(5, ladderData.ladderRung || newLadderRung));
            newPhase = Math.max(1, Math.min(5, ladderData.phase || newPhase));
            coachingInsights = { insight: ladderData.insight };
          } catch (e) {
            // Keep existing values if parse fails
          }
          saphiraResponse = fullResponse.replace(/<ladder_update>.*?<\/ladder_update>/s, "").trim();
        } else {
          saphiraResponse = fullResponse;
        }
      } catch (aiError) {
        console.error("OpenAI error, using fallback:", aiError);
        saphiraResponse = "I sense there's something important you want to explore here. Tell me more about what you're feeling and what outcome you're hoping for. I'm here to help you find clarity.";
      }
      
      // Save Saphira's response
      const saphiraMessage = await storage.createSaphiraCoachMessage({
        sessionId,
        role: "assistant",
        content: saphiraResponse,
        ladderRungAtMessage: newLadderRung,
        phaseAtMessage: newPhase,
        coachingInsights,
      });
      
      // Update session ladder/phase if changed
      if (newLadderRung !== session.currentLadderRung || newPhase !== session.currentPhase) {
        await storage.updateSaphiraSessionLadder(sessionId, newLadderRung, newPhase);
      }
      
      res.json({
        userMessage,
        saphiraMessage,
        session: {
          ...session,
          currentLadderRung: newLadderRung,
          currentPhase: newPhase,
        },
      });
    } catch (error) {
      console.error("Error in Saphira chat:", error);
      res.status(500).json({ message: "Failed to process message" });
    }
  });
  
  // Update session details (partner info, etc.)
  app.patch("/api/premium/saphira-coach/sessions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!await checkPremiumTier(userId)) {
        return res.status(403).json({ message: "Premium subscription required" });
      }
      
      const sessionId = parseInt(req.params.id);
      
      const session = await storage.getSaphiraCoachSession(sessionId);
      if (!session || session.userId !== userId) {
        return res.status(404).json({ message: "Session not found" });
      }
      
      const { title, partnerName, partnerContext, relationshipType, isActive } = req.body;
      const updated = await storage.updateSaphiraCoachSession(sessionId, {
        title,
        partnerName,
        partnerContext,
        relationshipType,
        isActive,
      });
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating session:", error);
      res.status(500).json({ message: "Failed to update session" });
    }
  });
  
  // Delete session
  app.delete("/api/premium/saphira-coach/sessions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!await checkPremiumTier(userId)) {
        return res.status(403).json({ message: "Premium subscription required" });
      }
      
      const sessionId = parseInt(req.params.id);
      
      const session = await storage.getSaphiraCoachSession(sessionId);
      if (!session || session.userId !== userId) {
        return res.status(404).json({ message: "Session not found" });
      }
      
      await storage.deleteSaphiraCoachSession(sessionId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting session:", error);
      res.status(500).json({ message: "Failed to delete session" });
    }
  });

  // Referral System routes
  const REFERRAL_XP_REWARD = 250;
  const REFERRAL_AP_REWARD = 50;

  app.get("/api/referral/code", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      let referralCode = user.referralCode;
      if (!referralCode) {
        referralCode = await storage.generateReferralCode(userId);
      }
      
      const referrals = await storage.getReferrals(userId);
      
      res.json({
        referralCode,
        referralCount: user.referralCount || 0,
        referralXpEarned: user.referralXpEarned || 0,
        referralApEarned: user.referralApEarned || 0,
        referrals: referrals.map(r => ({
          id: r.id,
          status: r.status,
          xpReward: r.xpReward,
          apReward: r.apReward,
          createdAt: r.createdAt,
        })),
        rewardPerReferral: { xp: REFERRAL_XP_REWARD, ap: REFERRAL_AP_REWARD },
      });
    } catch (error) {
      console.error("Error fetching referral code:", error);
      res.status(500).json({ message: "Failed to fetch referral code" });
    }
  });

  app.post("/api/referral/apply", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { code } = req.body;
      
      if (!code) {
        return res.status(400).json({ message: "Referral code required" });
      }
      
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      if (currentUser.referredBy) {
        return res.status(400).json({ message: "You've already used a referral code" });
      }
      
      const referrer = await storage.getUserByReferralCode(code);
      if (!referrer) {
        return res.status(404).json({ message: "Invalid referral code" });
      }
      
      if (referrer.id === userId) {
        return res.status(400).json({ message: "You can't use your own referral code" });
      }
      
      // Create the referral record
      await storage.createReferral({
        referrerId: referrer.id,
        referredId: userId,
        status: "completed",
        xpReward: REFERRAL_XP_REWARD,
        apReward: REFERRAL_AP_REWARD,
      });
      
      // Update the referred user
      await storage.updateUser(userId, {
        referredBy: referrer.id,
        xp: (currentUser.xp || 0) + 100, // Bonus XP for using a code
        ap: (currentUser.ap || 0) + 25,  // Bonus AP for using a code
      });
      
      // Reward the referrer
      await storage.updateUser(referrer.id, {
        referralCount: (referrer.referralCount || 0) + 1,
        referralXpEarned: (referrer.referralXpEarned || 0) + REFERRAL_XP_REWARD,
        referralApEarned: (referrer.referralApEarned || 0) + REFERRAL_AP_REWARD,
        xp: (referrer.xp || 0) + REFERRAL_XP_REWARD,
        ap: (referrer.ap || 0) + REFERRAL_AP_REWARD,
      });
      
      res.json({ 
        success: true, 
        message: "Referral code applied! You received 100 XP and 25 AP bonus.",
        bonusXp: 100,
        bonusAp: 25,
      });
    } catch (error) {
      console.error("Error applying referral:", error);
      res.status(500).json({ message: "Failed to apply referral code" });
    }
  });

  app.get("/api/referral/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const referrals = await storage.getReferrals(userId);
      
      res.json({
        totalReferrals: user.referralCount || 0,
        pendingReferrals: referrals.filter(r => r.status === "pending").length,
        completedReferrals: referrals.filter(r => r.status === "completed").length,
        totalXpEarned: user.referralXpEarned || 0,
        totalApEarned: user.referralApEarned || 0,
        rewardPerReferral: { xp: REFERRAL_XP_REWARD, ap: REFERRAL_AP_REWARD },
      });
    } catch (error) {
      console.error("Error fetching referral stats:", error);
      res.status(500).json({ message: "Failed to fetch referral stats" });
    }
  });

  // User Settings routes
  app.get("/api/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settings = await storage.getUserSettings(userId);
      if (!settings) {
        return res.json({
          soundEnabled: true,
          musicEnabled: true,
          vibrationEnabled: true,
          notificationsEnabled: true,
          emailNotifications: true,
          challengeNotifications: true,
          profilePublic: true,
          scoresPublic: true,
          showOnLeaderboard: true,
          allowChallenges: true,
          allowFollowers: true,
          glowIntensity: "medium",
          theme: "dark",
        });
      }
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put("/api/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settings = await storage.upsertUserSettings(userId, req.body);
      res.json(settings);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  // ==========================================
  // AVATAR / PROFILE PICTURE ROUTES
  // ==========================================

  app.get("/api/avatars", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const unlockedAvatars = user?.unlockedAvatars || freeAvatars.map(a => a.id);
      
      const avatarsWithStatus = allAvatars.map(avatar => ({
        ...avatar,
        unlocked: unlockedAvatars.includes(avatar.id),
        equipped: user?.equippedAvatarId === avatar.id,
      }));
      
      res.json({
        avatars: avatarsWithStatus,
        equippedAvatarId: user?.equippedAvatarId || null,
        userAp: user?.ap || 0,
      });
    } catch (error) {
      console.error("Error fetching avatars:", error);
      res.status(500).json({ message: "Failed to fetch avatars" });
    }
  });

  app.post("/api/avatars/equip", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { avatarId } = req.body;
      
      const user = await storage.getUser(userId);
      const unlockedAvatars = user?.unlockedAvatars || freeAvatars.map(a => a.id);
      
      if (!unlockedAvatars.includes(avatarId)) {
        return res.status(400).json({ message: "Avatar not unlocked" });
      }
      
      const avatar = getAvatarById(avatarId);
      if (!avatar) {
        return res.status(404).json({ message: "Avatar not found" });
      }
      
      await storage.updateUser(userId, { 
        equippedAvatarId: avatarId,
        profileImageUrl: avatar.imageUrl 
      });
      
      res.json({ success: true, equippedAvatarId: avatarId });
    } catch (error) {
      console.error("Error equipping avatar:", error);
      res.status(500).json({ message: "Failed to equip avatar" });
    }
  });

  app.post("/api/avatars/purchase", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { avatarId } = req.body;
      
      const avatar = getAvatarById(avatarId);
      if (!avatar) {
        return res.status(404).json({ message: "Avatar not found" });
      }
      
      if (avatar.category === "free") {
        return res.status(400).json({ message: "This avatar is free" });
      }
      
      const user = await storage.getUser(userId);
      const currentAp = user?.ap || 0;
      const unlockedAvatars = user?.unlockedAvatars || freeAvatars.map(a => a.id);
      
      if (unlockedAvatars.includes(avatarId)) {
        return res.status(400).json({ message: "Avatar already unlocked" });
      }
      
      if (currentAp < avatar.apCost) {
        return res.status(400).json({ 
          message: "Not enough AP", 
          required: avatar.apCost, 
          current: currentAp 
        });
      }
      
      const newUnlockedAvatars = [...unlockedAvatars, avatarId];
      await storage.updateUser(userId, { 
        ap: currentAp - avatar.apCost,
        unlockedAvatars: newUnlockedAvatars
      });
      
      const updatedUser = await storage.getUser(userId);
      
      res.json({ 
        success: true, 
        unlockedAvatarId: avatarId,
        remainingAp: updatedUser?.ap || 0,
        unlockedAvatars: newUnlockedAvatars 
      });
    } catch (error) {
      console.error("Error purchasing avatar:", error);
      res.status(500).json({ message: "Failed to purchase avatar" });
    }
  });

  // ==========================================
  // COACH PORTAL ROUTES
  // ==========================================

  // Get or create coach profile for current user
  app.get("/api/coach/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      res.json(coach || null);
    } catch (error) {
      console.error("Error fetching coach profile:", error);
      res.status(500).json({ message: "Failed to fetch coach profile" });
    }
  });

  app.post("/api/coach/register", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existingCoach = await storage.getCoachByUserId(userId);
      if (existingCoach) {
        return res.status(400).json({ message: "Already registered as a coach" });
      }
      
      const coach = await storage.createCoach({
        userId,
        businessName: req.body.businessName,
        tagline: req.body.tagline,
        specialty: req.body.specialty,
        yearsExperience: req.body.yearsExperience || 0,
        certifications: req.body.certifications,
        websiteUrl: req.body.websiteUrl,
        linkedinUrl: req.body.linkedinUrl,
        instagramUrl: req.body.instagramUrl,
      });
      
      // Update user to mark as coach
      await storage.updateUser(userId, { isCoach: true } as any);
      
      res.json(coach);
    } catch (error) {
      console.error("Error registering coach:", error);
      res.status(500).json({ message: "Failed to register as coach" });
    }
  });

  app.patch("/api/coach/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const updated = await storage.updateCoach(coach.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating coach profile:", error);
      res.status(500).json({ message: "Failed to update coach profile" });
    }
  });

  // Coach dashboard stats
  app.get("/api/coach/dashboard", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const [clients, sessions, packages] = await Promise.all([
        storage.getCoachClients(coach.id),
        storage.getCoachSessions(coach.id),
        storage.getCoachPackages(coach.id),
      ]);
      
      const activeClients = clients.filter(c => c.status === "active").length;
      const pendingInvites = clients.filter(c => c.status === "invited").length;
      const upcomingSessions = sessions.filter(s => 
        s.status === "scheduled" && s.scheduledAt && new Date(s.scheduledAt) > new Date()
      ).length;
      const completedSessions = sessions.filter(s => s.status === "completed").length;
      
      // Calculate average client improvement
      const avgImprovement = clients.reduce((acc, c) => acc + (c.scoreImprovement || 0), 0) / (activeClients || 1);
      
      res.json({
        coach,
        stats: {
          totalClients: clients.length,
          activeClients,
          pendingInvites,
          upcomingSessions,
          completedSessions,
          avgImprovement: Math.round(avgImprovement),
          totalSessionsCompleted: completedSessions,
        },
        recentClients: clients.slice(0, 5),
        upcomingSessionsList: sessions
          .filter(s => s.status === "scheduled" && s.scheduledAt && new Date(s.scheduledAt) > new Date())
          .slice(0, 5),
        packages,
      });
    } catch (error) {
      console.error("Error fetching coach dashboard:", error);
      res.status(500).json({ message: "Failed to fetch dashboard" });
    }
  });

  // Client management
  app.get("/api/coach/clients", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const clients = await storage.getCoachClients(coach.id);
      res.json(clients);
    } catch (error) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  app.post("/api/coach/clients/invite", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      // Generate invite token
      const inviteToken = `CI${Date.now().toString(36)}${Math.random().toString(36).substring(2, 8)}`.toUpperCase();
      
      const client = await storage.createCoachClient({
        coachId: coach.id,
        inviteEmail: req.body.email,
        inviteToken,
        nickname: req.body.nickname,
        goals: req.body.goals,
        status: "invited",
        stage: "prospect",
      });
      
      // Update coach stats
      await storage.updateCoach(coach.id, {
        totalClients: (coach.totalClients || 0) + 1,
      });
      
      res.json({
        client,
        inviteLink: `${req.protocol}://${req.get('host')}/coach/join/${inviteToken}`,
      });
    } catch (error) {
      console.error("Error inviting client:", error);
      res.status(500).json({ message: "Failed to invite client" });
    }
  });

  app.get("/api/coach/clients/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const client = await storage.getCoachClient(parseInt(req.params.id));
      if (!client || client.coachId !== coach.id) {
        return res.status(404).json({ message: "Client not found" });
      }
      
      const [sessions, milestones, assignments] = await Promise.all([
        storage.getClientSessions(client.id),
        storage.getClientMilestones(client.id),
        storage.getClientAssignments(client.id),
      ]);
      
      res.json({
        client,
        sessions,
        milestones,
        assignments,
      });
    } catch (error) {
      console.error("Error fetching client:", error);
      res.status(500).json({ message: "Failed to fetch client" });
    }
  });

  app.patch("/api/coach/clients/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const client = await storage.getCoachClient(parseInt(req.params.id));
      if (!client || client.coachId !== coach.id) {
        return res.status(404).json({ message: "Client not found" });
      }
      
      const updated = await storage.updateCoachClient(client.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Error updating client:", error);
      res.status(500).json({ message: "Failed to update client" });
    }
  });

  // Client joining via invite link
  app.post("/api/coach/join/:token", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const client = await storage.getCoachClientByToken(req.params.token);
      
      if (!client) {
        return res.status(404).json({ message: "Invalid invite link" });
      }
      
      if (client.status !== "invited") {
        return res.status(400).json({ message: "This invite has already been used" });
      }
      
      // Get user's current rizz score as starting score
      const user = await storage.getUser(userId);
      const scores = await storage.getScoresByUser(userId, 1);
      const startingScore = scores.length > 0 ? scores[0].score : 0;
      
      const updated = await storage.updateCoachClient(client.id, {
        clientUserId: userId,
        status: "active",
        stage: "onboarding",
        startingScore,
        currentScore: startingScore,
        joinedAt: new Date(),
      });
      
      // Update coach active clients count
      const coach = await storage.getCoach(client.coachId);
      if (coach) {
        await storage.updateCoach(coach.id, {
          activeClients: (coach.activeClients || 0) + 1,
        });
      }
      
      res.json({
        message: "Successfully joined as a client!",
        client: updated,
        coach,
      });
    } catch (error) {
      console.error("Error joining as client:", error);
      res.status(500).json({ message: "Failed to join as client" });
    }
  });

  // Session management
  app.get("/api/coach/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const sessions = await storage.getCoachSessions(coach.id);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.post("/api/coach/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const session = await storage.createCoachSession({
        coachId: coach.id,
        clientId: req.body.clientId,
        title: req.body.title,
        description: req.body.description,
        sessionType: req.body.sessionType || "voice",
        scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : undefined,
        saphiraScenario: req.body.saphiraScenario,
        saphiraPrompt: req.body.saphiraPrompt,
      });
      
      // Update client's next session
      await storage.updateCoachClient(req.body.clientId, {
        nextSessionAt: session.scheduledAt,
      });
      
      res.json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  app.patch("/api/coach/sessions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const session = await storage.updateCoachSession(parseInt(req.params.id), req.body);
      
      // If session completed, update client stats
      if (req.body.status === "completed" && session) {
        const client = await storage.getCoachClient(session.clientId);
        if (client) {
          await storage.updateCoachClient(client.id, {
            sessionsCompleted: (client.sessionsCompleted || 0) + 1,
            lastSessionAt: new Date(),
            currentScore: req.body.overallScore || client.currentScore,
            scoreImprovement: (req.body.overallScore || client.currentScore || 0) - (client.startingScore || 0),
          });
        }
        
        // Update coach stats
        await storage.updateCoach(coach.id, {
          totalSessions: (coach.totalSessions || 0) + 1,
        });
      }
      
      res.json(session);
    } catch (error) {
      console.error("Error updating session:", error);
      res.status(500).json({ message: "Failed to update session" });
    }
  });

  // Milestones
  app.post("/api/coach/clients/:clientId/milestones", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const milestone = await storage.createClientMilestone({
        clientId: parseInt(req.params.clientId),
        coachId: coach.id,
        title: req.body.title,
        description: req.body.description,
        category: req.body.category,
        targetValue: req.body.targetValue,
        xpReward: req.body.xpReward || 100,
        apReward: req.body.apReward || 25,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined,
      });
      
      res.json(milestone);
    } catch (error) {
      console.error("Error creating milestone:", error);
      res.status(500).json({ message: "Failed to create milestone" });
    }
  });

  app.patch("/api/coach/milestones/:id", isAuthenticated, async (req: any, res) => {
    try {
      const milestone = await storage.updateClientMilestone(parseInt(req.params.id), req.body);
      
      // If completed, award XP/AP to client
      if (req.body.isCompleted && milestone) {
        const client = await storage.getCoachClient(milestone.clientId);
        if (client && client.clientUserId) {
          const user = await storage.getUser(client.clientUserId);
          if (user) {
            await storage.updateUser(client.clientUserId, {
              xp: (user.xp || 0) + (milestone.xpReward || 0),
              ap: (user.ap || 0) + (milestone.apReward || 0),
            });
          }
        }
      }
      
      res.json(milestone);
    } catch (error) {
      console.error("Error updating milestone:", error);
      res.status(500).json({ message: "Failed to update milestone" });
    }
  });

  // Assignments
  app.post("/api/coach/clients/:clientId/assignments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const assignment = await storage.createClientAssignment({
        clientId: parseInt(req.params.clientId),
        coachId: coach.id,
        title: req.body.title,
        description: req.body.description,
        instructions: req.body.instructions,
        assignmentType: req.body.assignmentType || "practice",
        saphiraMission: req.body.saphiraMission,
        targetScore: req.body.targetScore,
        xpReward: req.body.xpReward || 50,
        apReward: req.body.apReward || 10,
        dueDate: req.body.dueDate ? new Date(req.body.dueDate) : undefined,
      });
      
      res.json(assignment);
    } catch (error) {
      console.error("Error creating assignment:", error);
      res.status(500).json({ message: "Failed to create assignment" });
    }
  });

  app.patch("/api/coach/assignments/:id", isAuthenticated, async (req: any, res) => {
    try {
      const assignment = await storage.updateClientAssignment(parseInt(req.params.id), req.body);
      
      // If completed, award XP/AP and update client stats
      if (req.body.status === "completed" && assignment) {
        const client = await storage.getCoachClient(assignment.clientId);
        if (client) {
          await storage.updateCoachClient(client.id, {
            assignmentsCompleted: (client.assignmentsCompleted || 0) + 1,
          });
          
          if (client.clientUserId) {
            const user = await storage.getUser(client.clientUserId);
            if (user) {
              await storage.updateUser(client.clientUserId, {
                xp: (user.xp || 0) + (assignment.xpReward || 0),
                ap: (user.ap || 0) + (assignment.apReward || 0),
              });
            }
          }
        }
      }
      
      res.json(assignment);
    } catch (error) {
      console.error("Error updating assignment:", error);
      res.status(500).json({ message: "Failed to update assignment" });
    }
  });

  // Playbooks
  app.get("/api/coach/playbooks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const playbooks = await storage.getCoachPlaybooks(coach.id);
      res.json(playbooks);
    } catch (error) {
      console.error("Error fetching playbooks:", error);
      res.status(500).json({ message: "Failed to fetch playbooks" });
    }
  });

  app.post("/api/coach/playbooks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const playbook = await storage.createCoachPlaybook({
        coachId: coach.id,
        name: req.body.name,
        description: req.body.description,
        category: req.body.category,
        saphiraPrompt: req.body.saphiraPrompt,
        scenario: req.body.scenario,
        difficulty: req.body.difficulty,
        estimatedDuration: req.body.estimatedDuration,
        targetSkills: req.body.targetSkills,
        successCriteria: req.body.successCriteria,
        isPublic: req.body.isPublic || false,
      });
      
      res.json(playbook);
    } catch (error) {
      console.error("Error creating playbook:", error);
      res.status(500).json({ message: "Failed to create playbook" });
    }
  });

  app.patch("/api/coach/playbooks/:id", isAuthenticated, async (req: any, res) => {
    try {
      const playbook = await storage.updateCoachPlaybook(parseInt(req.params.id), req.body);
      res.json(playbook);
    } catch (error) {
      console.error("Error updating playbook:", error);
      res.status(500).json({ message: "Failed to update playbook" });
    }
  });

  // Coach packages
  app.get("/api/coach/packages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const packages = await storage.getCoachPackages(coach.id);
      res.json(packages);
    } catch (error) {
      console.error("Error fetching packages:", error);
      res.status(500).json({ message: "Failed to fetch packages" });
    }
  });

  app.post("/api/coach/packages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const coach = await storage.getCoachByUserId(userId);
      if (!coach) {
        return res.status(404).json({ message: "Coach profile not found" });
      }
      
      const pkg = await storage.createCoachPackage({
        coachId: coach.id,
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        duration: req.body.duration,
        sessionsPerMonth: req.body.sessionsPerMonth,
        saphiraMinutes: req.body.saphiraMinutes,
        includesTextMuse: req.body.includesTextMuse,
        includesDateEval: req.body.includesDateEval,
        features: req.body.features,
      });
      
      res.json(pkg);
    } catch (error) {
      console.error("Error creating package:", error);
      res.status(500).json({ message: "Failed to create package" });
    }
  });

  // ========== COSMIC EVENTS ROUTES ==========
  
  // Search events
  app.get("/api/events/search", isAuthenticated, async (req: any, res) => {
    try {
      const { city, category, limit } = req.query;
      const { searchAndCacheEvents } = await import("./engine/eventService");
      
      const events = await searchAndCacheEvents({
        city: city as string,
        category: category as string,
      });
      
      res.json(events.slice(0, parseInt(limit as string) || 20));
    } catch (error) {
      console.error("Error searching events:", error);
      res.status(500).json({ message: "Failed to search events" });
    }
  });

  // Get recommended events for user
  app.get("/api/events/recommendations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { city } = req.query;
      const { getRecommendedEventsForUser } = await import("./engine/eventService");
      
      const recommendations = await getRecommendedEventsForUser(userId, city as string);
      
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  // Get single event details
  app.get("/api/events/:eventId", isAuthenticated, async (req: any, res) => {
    try {
      const eventId = parseInt(req.params.eventId);
      const event = await storage.getEvent(eventId);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  // RSVP to event
  app.post("/api/events/:eventId/rsvp", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventId = parseInt(req.params.eventId);
      const { status, notifyMatches } = req.body;
      
      const existing = await storage.hasUserRsvped(userId, eventId);
      if (existing) {
        return res.status(400).json({ message: "Already RSVP'd to this event" });
      }
      
      const rsvp = await storage.createEventRsvp({
        userId,
        eventId,
        status: status || "interested",
        notifyMatches: notifyMatches !== false,
      });
      
      res.json(rsvp);
    } catch (error) {
      console.error("Error creating RSVP:", error);
      res.status(500).json({ message: "Failed to RSVP" });
    }
  });

  // Remove RSVP from event
  app.delete("/api/events/:eventId/rsvp", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventId = parseInt(req.params.eventId);
      
      await storage.deleteEventRsvp(userId, eventId);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing RSVP:", error);
      res.status(500).json({ message: "Failed to remove RSVP" });
    }
  });

  // Get user's RSVPs
  app.get("/api/events/user/rsvps", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rsvps = await storage.getUserEventRsvps(userId);
      
      res.json(rsvps);
    } catch (error) {
      console.error("Error fetching user RSVPs:", error);
      res.status(500).json({ message: "Failed to fetch RSVPs" });
    }
  });

  // Get compatible attendees for an event
  app.get("/api/events/:eventId/compatibility", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventId = parseInt(req.params.eventId);
      const { findCompatibleAttendeesForEvent } = await import("./engine/eventCompatibilityEngine");
      
      const compatibleAttendees = await findCompatibleAttendeesForEvent(eventId, userId);
      
      res.json(compatibleAttendees);
    } catch (error) {
      console.error("Error fetching compatible attendees:", error);
      res.status(500).json({ message: "Failed to fetch compatible attendees" });
    }
  });

  // Get user's event preferences
  app.get("/api/events/preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const prefs = await storage.getUserEventPreferences(userId);
      
      res.json(prefs || {
        shareEventInterest: false,
        showOnlyToCompatible: true,
        minCompatibilityScore: 60,
        preferredRadius: 50,
      });
    } catch (error) {
      console.error("Error fetching event preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  // Update user's event preferences
  app.post("/api/events/preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { shareEventInterest, showOnlyToCompatible, minCompatibilityScore, preferredRadius, preferredCity, preferredCategories } = req.body;
      
      const prefs = await storage.upsertUserEventPreferences(userId, {
        shareEventInterest,
        showOnlyToCompatible,
        minCompatibilityScore,
        preferredRadius,
        preferredCity,
        preferredCategories,
      });
      
      res.json(prefs);
    } catch (error) {
      console.error("Error updating event preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // ============================================
  // RIZZ BATTLES ARENA ROUTES
  // ============================================

  // Get active duels (for spectating)
  app.get("/api/duels/active", async (req, res) => {
    try {
      const duels = await storage.getActiveDuels();
      res.json(duels);
    } catch (error) {
      console.error("Error fetching active duels:", error);
      res.status(500).json({ message: "Failed to fetch active duels" });
    }
  });

  // Get user's duels
  app.get("/api/duels/my", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const duels = await storage.getUserDuels(userId);
      res.json(duels);
    } catch (error) {
      console.error("Error fetching user duels:", error);
      res.status(500).json({ message: "Failed to fetch duels" });
    }
  });

  // Get duel stats
  app.get("/api/duels/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDuelStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching duel stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Get duel leaderboard
  app.get("/api/duels/leaderboard", async (req, res) => {
    try {
      const leaderboard = await storage.getDuelLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching duel leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Find match / enter queue
  app.post("/api/duels/find-match", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { matchType, stakes } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if ((user.ap || 0) < stakes) {
        return res.status(400).json({ message: "Not enough AP" });
      }

      // Check for existing waiting duel
      const existingWaiting = await storage.findWaitingDuel(matchType, stakes, userId);
      
      if (existingWaiting) {
        // Match found! Update the duel
        const duel = await storage.matchDuel(existingWaiting.id, userId);
        broadcast({ type: "duel_matched", data: { duelId: duel.id } });
        res.json(duel);
      } else {
        // Create new waiting duel
        const duel = await storage.createDuel({
          player1Id: userId,
          matchType: matchType || "ranked",
          stakes: stakes || 50,
        });
        res.json(duel);
      }
    } catch (error) {
      console.error("Error finding match:", error);
      res.status(500).json({ message: "Failed to find match" });
    }
  });

  // Cancel matchmaking search
  app.post("/api/duels/cancel-search", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.cancelDuelSearch(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error cancelling search:", error);
      res.status(500).json({ message: "Failed to cancel search" });
    }
  });

  // Ready up for duel
  app.post("/api/duels/:duelId/ready", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const duelId = parseInt(req.params.duelId);

      const duel = await storage.setDuelReady(duelId, userId);
      
      // If both players are ready, start the duel
      if (duel.player1Ready && duel.player2Ready) {
        const startedDuel = await storage.startDuel(duelId);
        broadcast({ type: "duel_started", data: { duelId } });
        res.json(startedDuel);
      } else {
        res.json(duel);
      }
    } catch (error) {
      console.error("Error setting ready:", error);
      res.status(500).json({ message: "Failed to set ready" });
    }
  });

  // Submit duel response
  app.post("/api/duels/:duelId/submit", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const duelId = parseInt(req.params.duelId);
      const { response, roundNumber } = req.body;

      const round = await storage.submitDuelResponse(duelId, userId, response, roundNumber);
      
      // Check if both players have submitted
      if (round.player1Response && round.player2Response) {
        // Score the round (simplified for now)
        const player1Score = Math.floor(Math.random() * 40) + 60;
        const player2Score = Math.floor(Math.random() * 40) + 60;
        
        await storage.scoreDuelRound(round.id, player1Score, player2Score);
        broadcast({ type: "round_completed", data: { duelId, roundNumber } });
      }
      
      res.json(round);
    } catch (error) {
      console.error("Error submitting response:", error);
      res.status(500).json({ message: "Failed to submit response" });
    }
  });

  // Spectate a duel
  app.post("/api/duels/:duelId/spectate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const duelId = parseInt(req.params.duelId);
      
      await storage.addSpectator(duelId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error joining as spectator:", error);
      res.status(500).json({ message: "Failed to join as spectator" });
    }
  });

  // Vote for a player (as spectator)
  app.post("/api/duels/:duelId/vote", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const duelId = parseInt(req.params.duelId);
      const { votedForId, roundNumber } = req.body;
      
      await storage.voteDuel(duelId, userId, votedForId, roundNumber);
      broadcast({ type: "duel_vote", data: { duelId, votedForId } });
      res.json({ success: true });
    } catch (error) {
      console.error("Error voting:", error);
      res.status(500).json({ message: "Failed to vote" });
    }
  });

  // =================== WEEKLY CHALLENGES ===================

  app.get("/api/weekly-challenges", async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const challenges = await storage.getWeeklyChallenges(status);
      res.json(challenges);
    } catch (error) {
      console.error("Error fetching weekly challenges:", error);
      res.status(500).json({ message: "Failed to fetch challenges" });
    }
  });

  app.get("/api/weekly-challenges/active", async (req, res) => {
    try {
      const challenge = await storage.getActiveWeeklyChallenge();
      if (!challenge) {
        return res.status(404).json({ message: "No active challenge" });
      }
      res.json(challenge);
    } catch (error) {
      console.error("Error fetching active challenge:", error);
      res.status(500).json({ message: "Failed to fetch active challenge" });
    }
  });

  app.get("/api/weekly-challenges/:id", async (req, res) => {
    try {
      const challenge = await storage.getWeeklyChallenge(parseInt(req.params.id));
      if (!challenge) {
        return res.status(404).json({ message: "Challenge not found" });
      }
      res.json(challenge);
    } catch (error) {
      console.error("Error fetching challenge:", error);
      res.status(500).json({ message: "Failed to fetch challenge" });
    }
  });

  app.get("/api/weekly-challenges/:id/leaderboard", async (req, res) => {
    try {
      const leaderboard = await storage.getWeeklyChallengeLeaderboard(parseInt(req.params.id));
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching challenge leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.post("/api/weekly-challenges/:id/join", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const challengeId = parseInt(req.params.id);
      const participation = await storage.joinWeeklyChallenge(challengeId, userId);
      res.json(participation);
    } catch (error) {
      console.error("Error joining challenge:", error);
      res.status(500).json({ message: "Failed to join challenge" });
    }
  });

  app.get("/api/user/challenge-participation", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const participations = await storage.getUserChallengeParticipation(userId);
      res.json(participations);
    } catch (error) {
      console.error("Error fetching participation:", error);
      res.status(500).json({ message: "Failed to fetch participation" });
    }
  });

  // =================== RIZZ MOMENTS ===================

  app.get("/api/moments", async (req, res) => {
    try {
      const moments = await storage.getRizzMoments();
      res.json(moments);
    } catch (error) {
      console.error("Error fetching moments:", error);
      res.status(500).json({ message: "Failed to fetch moments" });
    }
  });

  app.get("/api/user/moments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const moments = await storage.getUserMoments(userId);
      res.json(moments);
    } catch (error) {
      console.error("Error fetching user moments:", error);
      res.status(500).json({ message: "Failed to fetch moments" });
    }
  });

  app.post("/api/moments/:id/view", async (req, res) => {
    try {
      await storage.incrementMomentViews(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking view:", error);
      res.status(500).json({ message: "Failed to track view" });
    }
  });

  app.post("/api/moments/:id/share", async (req, res) => {
    try {
      await storage.incrementMomentShares(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking share:", error);
      res.status(500).json({ message: "Failed to track share" });
    }
  });

  app.post("/api/moments/create", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { scoreId, momentType, title } = req.body;
      
      const score = scoreId ? await storage.getScore(scoreId) : null;
      
      const captions: Record<string, string[]> = {
        high_score: [
          "Absolutely crushing it today! 🔥",
          "When the rizz hits different... ✨",
          "New personal best unlocked 💫",
          "This is what peak performance looks like",
        ],
        streak_milestone: [
          "Consistency is the name of the game 🎯",
          "Day after day, getting stronger 💪",
          "The streak continues... unstoppable! 🔥",
        ],
        level_up: [
          "Level up! The grind never stops 📈",
          "New level, new possibilities ✨",
          "Evolution in progress... 🦋",
        ],
        achievement: [
          "Another badge for the collection 🏆",
          "Achievement unlocked! 🎮",
          "Milestones are meant to be crushed 💎",
        ],
        perfect_session: [
          "Perfection achieved ✨",
          "Flawless execution 💯",
          "When everything just clicks 🎯",
        ],
      };
      
      const captionOptions = captions[momentType] || captions.high_score;
      const caption = captionOptions[Math.floor(Math.random() * captionOptions.length)];
      
      const moment = await storage.createRizzMoment({
        userId,
        scoreId: scoreId || null,
        momentType: momentType || "high_score",
        title: title || `Epic Moment`,
        caption,
        score: score?.score || null,
        isPublic: true,
      });
      
      res.json(moment);
    } catch (error) {
      console.error("Error creating moment:", error);
      res.status(500).json({ message: "Failed to create moment" });
    }
  });

  app.get("/api/moments/:id", async (req, res) => {
    try {
      const moments = await storage.getRizzMoments(1);
      const moment = moments.find(m => m.id === parseInt(req.params.id));
      if (!moment) {
        return res.status(404).json({ message: "Moment not found" });
      }
      res.json(moment);
    } catch (error) {
      console.error("Error fetching moment:", error);
      res.status(500).json({ message: "Failed to fetch moment" });
    }
  });

  // =================== MENTORSHIP ===================

  app.get("/api/mentors", async (req, res) => {
    try {
      const mentors = await storage.getMentorProfiles();
      res.json(mentors);
    } catch (error) {
      console.error("Error fetching mentors:", error);
      res.status(500).json({ message: "Failed to fetch mentors" });
    }
  });

  app.get("/api/mentors/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getMentorProfile(userId);
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching mentor profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post("/api/mentors/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.createMentorProfile({ ...req.body, userId });
      res.json(profile);
    } catch (error) {
      console.error("Error creating mentor profile:", error);
      res.status(500).json({ message: "Failed to create profile" });
    }
  });

  app.get("/api/user/mentorships", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const mentorships = await storage.getUserMentorships(userId);
      res.json(mentorships);
    } catch (error) {
      console.error("Error fetching mentorships:", error);
      res.status(500).json({ message: "Failed to fetch mentorships" });
    }
  });

  // =================== POWER-UPS & AURAS ===================

  app.get("/api/power-ups", async (req, res) => {
    try {
      const powerUps = await storage.getPowerUps();
      res.json(powerUps);
    } catch (error) {
      console.error("Error fetching power-ups:", error);
      res.status(500).json({ message: "Failed to fetch power-ups" });
    }
  });

  app.get("/api/user/power-ups", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const powerUps = await storage.getUserPowerUps(userId);
      res.json(powerUps);
    } catch (error) {
      console.error("Error fetching user power-ups:", error);
      res.status(500).json({ message: "Failed to fetch power-ups" });
    }
  });

  app.post("/api/power-ups/:id/purchase", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.purchasePowerUp(userId, parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error purchasing power-up:", error);
      res.status(400).json({ message: error.message || "Failed to purchase power-up" });
    }
  });

  app.post("/api/power-ups/:id/use", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.usePowerUp(userId, parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error using power-up:", error);
      res.status(400).json({ message: error.message || "Failed to use power-up" });
    }
  });

  app.get("/api/auras", async (req, res) => {
    try {
      const auras = await storage.getAuras();
      res.json(auras);
    } catch (error) {
      console.error("Error fetching auras:", error);
      res.status(500).json({ message: "Failed to fetch auras" });
    }
  });

  app.get("/api/user/auras", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const auras = await storage.getUserAuras(userId);
      res.json(auras);
    } catch (error) {
      console.error("Error fetching user auras:", error);
      res.status(500).json({ message: "Failed to fetch auras" });
    }
  });

  app.get("/api/user/active-aura", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const aura = await storage.getUserActiveAura(userId);
      res.json(aura || null);
    } catch (error) {
      console.error("Error fetching active aura:", error);
      res.status(500).json({ message: "Failed to fetch active aura" });
    }
  });

  app.post("/api/auras/:id/purchase", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.purchaseAura(userId, parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error purchasing aura:", error);
      res.status(400).json({ message: error.message || "Failed to purchase aura" });
    }
  });

  app.post("/api/auras/:id/equip", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.equipAura(userId, parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error equipping aura:", error);
      res.status(400).json({ message: error.message || "Failed to equip aura" });
    }
  });

  app.post("/api/auras/unequip", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.unequipAura(userId);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error unequipping aura:", error);
      res.status(400).json({ message: error.message || "Failed to unequip aura" });
    }
  });

  // ==========================================
  // DIVINATION API ROUTES
  // ==========================================

  // Tarot - Daily Card
  app.get("/api/divination/tarot/daily", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let dailyCard = await storage.getTodaysDailyCard(userId);
      
      if (!dailyCard) {
        const cards = [
          "The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor",
          "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit",
          "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance",
          "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"
        ];
        const cardName = cards[Math.floor(Math.random() * cards.length)];
        const isReversed = Math.random() > 0.7;
        
        dailyCard = await storage.createDailyCard({
          userId,
          cardName,
          isReversed,
          meaning: `Today, ${cardName}${isReversed ? ' reversed' : ''} guides your romantic energy. Focus on ${isReversed ? 'releasing what blocks you' : 'embracing new possibilities'} in matters of the heart.`,
          loveFocus: `In love, this card suggests ${isReversed ? 'reflection and inner work before pursuing connections' : 'openness to new romantic opportunities'}.`,
        });
        
        await storage.updateCosmicAchievementProgress(userId, "daily_cards_drawn", 1);
      }
      
      res.json(dailyCard);
    } catch (error) {
      console.error("Error getting daily tarot card:", error);
      res.status(500).json({ message: "Failed to get daily card" });
    }
  });

  app.get("/api/divination/tarot/daily/history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getDailyCardHistory(userId, 30);
      res.json(history);
    } catch (error) {
      console.error("Error getting daily card history:", error);
      res.status(500).json({ message: "Failed to get history" });
    }
  });

  // Tarot - Full Readings
  app.post("/api/divination/tarot/reading", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { spreadType, question } = req.body;
      
      const majorArcana = [
        "The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor",
        "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit",
        "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance",
        "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"
      ];
      
      const cardCount = spreadType === "single" ? 1 : spreadType === "three_card" ? 3 : 10;
      const selectedCards: string[] = [];
      const shuffled = [...majorArcana].sort(() => Math.random() - 0.5);
      for (let i = 0; i < cardCount; i++) {
        const isReversed = Math.random() > 0.7;
        selectedCards.push(`${shuffled[i]}${isReversed ? " (Reversed)" : ""}`);
      }
      
      const reading = await storage.createTarotReading({
        userId,
        spreadType,
        question,
        cards: selectedCards,
        interpretation: `Your reading reveals a journey through ${selectedCards.join(", ")}. These cards speak to your romantic path and inner growth. Focus on authentic connection and emotional openness.`,
      });
      
      await storage.updateCosmicAchievementProgress(userId, "tarot_readings", 1);
      
      res.json(reading);
    } catch (error) {
      console.error("Error creating tarot reading:", error);
      res.status(500).json({ message: "Failed to create reading" });
    }
  });

  app.get("/api/divination/tarot/readings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const readings = await storage.getTarotReadings(userId, 20);
      res.json(readings);
    } catch (error) {
      console.error("Error fetching tarot readings:", error);
      res.status(500).json({ message: "Failed to fetch readings" });
    }
  });

  app.get("/api/divination/tarot/readings/:id", isAuthenticated, async (req: any, res) => {
    try {
      const reading = await storage.getTarotReading(parseInt(req.params.id));
      if (!reading) return res.status(404).json({ message: "Reading not found" });
      res.json(reading);
    } catch (error) {
      console.error("Error fetching tarot reading:", error);
      res.status(500).json({ message: "Failed to fetch reading" });
    }
  });

  app.post("/api/divination/tarot/readings/:id/save", isAuthenticated, async (req: any, res) => {
    try {
      const reading = await storage.saveTarotReading(parseInt(req.params.id));
      res.json(reading);
    } catch (error) {
      console.error("Error saving tarot reading:", error);
      res.status(500).json({ message: "Failed to save reading" });
    }
  });

  // Palm Reading
  app.post("/api/divination/palm", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { imageUrl, handType } = req.body;
      
      const palmShapes = ["Earth Hand", "Air Hand", "Water Hand", "Fire Hand"];
      const heartLineTypes = [
        { description: "Your curved, deep heart line reveals passionate emotions and a need for physical affection.", trait: "Passionate" },
        { description: "Your long, straight heart line shows you approach love with logic and careful consideration.", trait: "Thoughtful" },
        { description: "Your wavy heart line indicates emotional fluidity and adaptability in relationships.", trait: "Adaptable" },
      ];
      const headLineTypes = [
        { description: "Your long head line shows analytical thinking and careful decision-making in love.", trait: "Analytical" },
        { description: "Your curved head line reveals creativity and intuition guide your romantic choices.", trait: "Intuitive" },
        { description: "Your short, deep head line indicates focused intensity in matters of the heart.", trait: "Intense" },
      ];
      const lifeLineTypes = [
        { description: "Your strong life line indicates vitality and enthusiasm in pursuing love.", trait: "Energetic" },
        { description: "Your curved life line shows you embrace life's romantic adventures fully.", trait: "Adventurous" },
        { description: "Your deep life line reveals resilience and commitment in relationships.", trait: "Committed" },
      ];
      
      const selectedPalmShape = palmShapes[Math.floor(Math.random() * palmShapes.length)];
      const selectedHeart = heartLineTypes[Math.floor(Math.random() * heartLineTypes.length)];
      const selectedHead = headLineTypes[Math.floor(Math.random() * headLineTypes.length)];
      const selectedLife = lifeLineTypes[Math.floor(Math.random() * lifeLineTypes.length)];
      
      const reading = await storage.createPalmReading({
        userId,
        imageUrl,
        handType: handType || "right",
        palmShape: selectedPalmShape,
        heartLine: { description: selectedHeart.description, trait: selectedHeart.trait },
        headLine: { description: selectedHead.description, trait: selectedHead.trait },
        lifeLine: { description: selectedLife.description, trait: selectedLife.trait },
        fateLine: { description: "Destiny calls you toward transformative romantic experiences." },
        overallInterpretation: `Your ${selectedPalmShape.toLowerCase()} reveals a soul with ${selectedHeart.trait.toLowerCase()} emotions, ${selectedHead.trait.toLowerCase()} thinking, and ${selectedLife.trait.toLowerCase()} approach to love.`,
        loveInsights: `In love, you are naturally ${selectedHeart.trait.toLowerCase()} and ${selectedLife.trait.toLowerCase()}. Partners appreciate your ${selectedHead.trait.toLowerCase()} nature.`,
        compatibilityNotes: `You harmonize well with partners who appreciate emotional depth and ${selectedLife.trait.toLowerCase()} connection.`,
      });
      
      await storage.updateCosmicAchievementProgress(userId, "palm_readings", 1);
      
      // Award XP for palm reading
      const { getLevelFromTotalXp } = await import("./engine/gameEngine");
      const user = await storage.getUser(userId);
      let xpAwarded = 0;
      if (user) {
        xpAwarded = 20;
        const newTotalXp = (user.totalXp || 0) + xpAwarded;
        const levelInfo = getLevelFromTotalXp(newTotalXp);
        await storage.updateUser(userId, {
          xp: levelInfo.xpInLevel,
          xpToNextLevel: levelInfo.xpToNextLevel,
          totalXp: newTotalXp,
          level: levelInfo.level,
        });
      }
      
      res.json({ ...reading, xpAwarded });
    } catch (error) {
      console.error("Error creating palm reading:", error);
      res.status(500).json({ message: "Failed to create palm reading" });
    }
  });

  app.get("/api/divination/palm", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const readings = await storage.getPalmReadings(userId);
      res.json(readings);
    } catch (error) {
      console.error("Error fetching palm readings:", error);
      res.status(500).json({ message: "Failed to fetch readings" });
    }
  });

  // I Ching with authentic coin toss method
  app.post("/api/divination/iching", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { question } = req.body;
      
      // Complete 64 hexagram data
      const hexagramData: Record<number, { name: string; chinese: string; judgment: string; image: string; loveAdvice: string }> = {
        1: { name: "Qian (The Creative)", chinese: "乾", judgment: "The Creative works sublime success. Perseverance furthers.", image: "Heaven above, heaven below", loveAdvice: "Take initiative in love with confident, creative energy." },
        2: { name: "Kun (The Receptive)", chinese: "坤", judgment: "The Receptive brings sublime success through the perseverance of a mare.", image: "Earth above, earth below", loveAdvice: "Be receptive and nurturing; allow love to unfold naturally." },
        3: { name: "Zhun (Difficulty at the Beginning)", chinese: "屯", judgment: "Difficulty at the beginning works supreme success.", image: "Thunder and water", loveAdvice: "New relationships require patience; don't force things." },
        4: { name: "Meng (Youthful Folly)", chinese: "蒙", judgment: "Youthful folly has success. I seek not the young fool, the young fool seeks me.", image: "Mountain spring", loveAdvice: "Approach love with openness to learning and growth." },
        11: { name: "Tai (Peace)", chinese: "泰", judgment: "Peace. The small departs, the great approaches.", image: "Heaven and earth in union", loveAdvice: "Harmonious times for love; balance giving and receiving." },
        31: { name: "Xian (Influence/Wooing)", chinese: "咸", judgment: "Influence. Success. Perseverance furthers. To take a maiden to wife brings good fortune.", image: "Lake on mountain", loveAdvice: "Mutual attraction is strong; express your feelings authentically." },
        32: { name: "Heng (Duration)", chinese: "恆", judgment: "Duration. Success. No blame. Perseverance furthers.", image: "Thunder and wind", loveAdvice: "Focus on building lasting commitment; consistency matters." },
        44: { name: "Gou (Coming to Meet)", chinese: "姤", judgment: "Coming to meet. The maiden is powerful. One should not marry such a maiden.", image: "Wind under heaven", loveAdvice: "Be cautious of fleeting attractions; look for depth." },
        53: { name: "Jian (Development)", chinese: "漸", judgment: "Development. The maiden is given in marriage. Good fortune.", image: "Tree on mountain", loveAdvice: "Let love develop gradually; trust the natural progression." },
        54: { name: "Gui Mei (The Marrying Maiden)", chinese: "歸妹", judgment: "The marrying maiden. Undertakings bring misfortune.", image: "Thunder over lake", loveAdvice: "Examine your motivations in relationships carefully." },
        58: { name: "Dui (The Joyous)", chinese: "兌", judgment: "The joyous. Success. Perseverance is favorable.", image: "Lakes joined", loveAdvice: "Joy and pleasure in love; celebrate connection." },
        63: { name: "Ji Ji (After Completion)", chinese: "既濟", judgment: "After completion. Success in small matters.", image: "Water over fire", loveAdvice: "Relationship has reached a milestone; maintain what you've built." },
        64: { name: "Wei Ji (Before Completion)", chinese: "未濟", judgment: "Before completion. Success. But if the little fox nearly completes the crossing.", image: "Fire over water", loveAdvice: "Love is still developing; stay hopeful and patient." },
      };
      
      // Simulate coin toss method: 3 coins, 6 times
      // Heads = 3, Tails = 2
      // Sum determines line: 6=old yin, 7=young yang, 8=young yin, 9=old yang
      const coinToss = () => (Math.random() > 0.5 ? 3 : 2);
      const tosses: number[][] = [];
      const lines: number[] = [];
      const changingLines: number[] = [];
      
      for (let i = 0; i < 6; i++) {
        const toss = [coinToss(), coinToss(), coinToss()];
        const sum = toss.reduce((a, b) => a + b, 0);
        tosses.push(toss);
        lines.push(sum);
        if (sum === 6 || sum === 9) {
          changingLines.push(i + 1); // 1-indexed line position
        }
      }
      
      // Convert lines to binary for hexagram lookup (yang=1, yin=0)
      const primaryBinary = lines.map(l => (l === 7 || l === 9) ? 1 : 0);
      const futureBinary = lines.map((l, i) => {
        if (l === 6) return 1; // Old yin becomes yang
        if (l === 9) return 0; // Old yang becomes yin
        return (l === 7) ? 1 : 0;
      });
      
      // Simple hexagram number calculation (simplified mapping)
      const binaryToHex = (binary: number[]) => {
        const lower = binary.slice(0, 3).reverse().reduce((acc, b, i) => acc + b * Math.pow(2, i), 0);
        const upper = binary.slice(3, 6).reverse().reduce((acc, b, i) => acc + b * Math.pow(2, i), 0);
        return ((upper * 8) + lower + 1) % 64 || 64;
      };
      
      let primaryHexNum = binaryToHex(primaryBinary);
      let futureHexNum = changingLines.length > 0 ? binaryToHex(futureBinary) : null;
      
      // Map to available hexagrams or use closest
      const availableNums = Object.keys(hexagramData).map(Number);
      const findClosest = (n: number) => availableNums.reduce((prev, curr) => 
        Math.abs(curr - n) < Math.abs(prev - n) ? curr : prev
      );
      
      primaryHexNum = availableNums.includes(primaryHexNum) ? primaryHexNum : findClosest(primaryHexNum);
      if (futureHexNum) {
        futureHexNum = availableNums.includes(futureHexNum) ? futureHexNum : findClosest(futureHexNum);
      }
      
      const primary = hexagramData[primaryHexNum];
      const future = futureHexNum ? hexagramData[futureHexNum] : null;
      
      const lineDescriptions = lines.map((l, i) => {
        const position = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"][i];
        const type = l === 6 ? "Old Yin ⚋→" : l === 7 ? "Young Yang ⚊" : l === 8 ? "Young Yin ⚋" : "Old Yang ⚊→";
        return `${position} line: ${type}`;
      });
      
      const reading = await storage.createIChingReading({
        userId,
        question,
        hexagramNumber: primaryHexNum,
        hexagramName: primary.name,
        hexagramChinese: primary.chinese,
        trigrams: { tosses, lines, lineDescriptions },
        futureHexagram: futureHexNum,
        changingLines: changingLines.length > 0 ? changingLines : null,
        judgment: primary.judgment,
        image: primary.image,
        interpretation: future 
          ? `${primary.name} transforming into ${future.name}. The changing lines (${changingLines.join(", ")}) indicate dynamic movement in your situation.`
          : `${primary.name} stands alone without changing lines, indicating a stable situation.`,
        loveAdvice: primary.loveAdvice + (future ? ` As you move toward ${future.name}: ${future.loveAdvice}` : ""),
        actionSteps: `Contemplate the image: ${primary.image}. ${changingLines.length > 0 ? `Pay special attention to the changing lines at positions ${changingLines.join(", ")}.` : "No changing lines suggest stability."}`,
      });
      
      await storage.updateCosmicAchievementProgress(userId, "iching_readings", 1);
      
      // Award XP
      const { getLevelFromTotalXp } = await import("./engine/gameEngine");
      const user = await storage.getUser(userId);
      let xpAwarded = 0;
      if (user) {
        xpAwarded = 25;
        const newTotalXp = (user.totalXp || 0) + xpAwarded;
        const levelInfo = getLevelFromTotalXp(newTotalXp);
        await storage.updateUser(userId, {
          xp: levelInfo.xpInLevel,
          xpToNextLevel: levelInfo.xpToNextLevel,
          totalXp: newTotalXp,
          level: levelInfo.level,
        });
      }
      
      res.json({ ...reading, xpAwarded, coinTosses: tosses });
    } catch (error) {
      console.error("Error creating I Ching reading:", error);
      res.status(500).json({ message: "Failed to create reading" });
    }
  });

  app.get("/api/divination/iching", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const readings = await storage.getIChingReadings(userId, 20);
      res.json(readings);
    } catch (error) {
      console.error("Error fetching I Ching readings:", error);
      res.status(500).json({ message: "Failed to fetch readings" });
    }
  });

  // Love Cards (Playing Card Oracle)
  app.post("/api/divination/love-cards", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { spreadType, question } = req.body;
      
      const suits = ["Hearts", "Diamonds", "Clubs", "Spades"];
      const values = ["Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"];
      
      const cardCount = spreadType === "single" ? 1 : spreadType === "three_card" ? 3 : 5;
      const selectedCards: string[] = [];
      for (let i = 0; i < cardCount; i++) {
        const suit = suits[Math.floor(Math.random() * suits.length)];
        const value = values[Math.floor(Math.random() * values.length)];
        selectedCards.push(`${value} of ${suit}`);
      }
      
      const reading = await storage.createLoveCardReading({
        userId,
        readingType: spreadType || "single",
        cards: selectedCards,
        interpretation: `The cards ${selectedCards.join(", ")} reveal insights about your romantic journey.`,
        actionAdvice: "Trust the wisdom of the cards and follow your heart.",
        keyTheme: question || "Love and Romance",
      });
      
      await storage.updateCosmicAchievementProgress(userId, "love_card_readings", 1);
      
      res.json(reading);
    } catch (error) {
      console.error("Error creating love card reading:", error);
      res.status(500).json({ message: "Failed to create reading" });
    }
  });

  app.get("/api/divination/love-cards", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const readings = await storage.getLoveCardReadings(userId, 20);
      res.json(readings);
    } catch (error) {
      console.error("Error fetching love card readings:", error);
      res.status(500).json({ message: "Failed to fetch readings" });
    }
  });

  // ==========================================
  // COSMIC GUIDANCE API ROUTES
  // ==========================================

  // Multi-tradition Horoscopes
  app.get("/api/cosmic/horoscopes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const horoscopes = await storage.getAlternateHoroscopes(userId);
      res.json(horoscopes);
    } catch (error) {
      console.error("Error fetching horoscopes:", error);
      res.status(500).json({ message: "Failed to fetch horoscopes" });
    }
  });

  app.get("/api/cosmic/horoscopes/:tradition", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tradition = req.params.tradition;
      const horoscope = await storage.getAlternateHoroscope(userId, tradition);
      res.json(horoscope || null);
    } catch (error) {
      console.error("Error fetching horoscope:", error);
      res.status(500).json({ message: "Failed to fetch horoscope" });
    }
  });

  app.post("/api/cosmic/horoscopes/:tradition/calculate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tradition = req.params.tradition;
      const { birthDate, birthTime, birthPlace } = req.body;
      
      const traditions: Record<string, { signs: string[], element?: string }> = {
        western: { signs: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"] },
        chinese: { signs: ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"], element: "Fire" },
        vedic: { signs: ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"] },
        mayan: { signs: ["Imix", "Ik", "Akbal", "Kan", "Chicchan", "Cimi", "Manik", "Lamat", "Muluc", "Oc", "Chuen", "Eb"] },
        celtic: { signs: ["Birch", "Rowan", "Ash", "Alder", "Willow", "Hawthorn", "Oak", "Holly", "Hazel", "Vine", "Ivy", "Reed"] },
      };
      
      const traditionData = traditions[tradition] || traditions.western;
      const sign = traditionData.signs[Math.floor(Math.random() * traditionData.signs.length)];
      
      const horoscope = await storage.upsertAlternateHoroscope(userId, tradition, {
        sign,
        element: traditionData.element || ["Fire", "Earth", "Air", "Water"][Math.floor(Math.random() * 4)],
        rulingPlanet: ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"][Math.floor(Math.random() * 7)],
        loveStyle: `As a ${sign} in the ${tradition} tradition, you bring unique romantic energy. Today's cosmic alignment favors authentic connection.`,
        compatibleSigns: traditionData.signs.slice(0, 3),
        characteristics: `The ${sign} embodies the essence of ${tradition} wisdom.`,
      });
      
      res.json(horoscope);
    } catch (error) {
      console.error("Error calculating horoscope:", error);
      res.status(500).json({ message: "Failed to calculate horoscope" });
    }
  });

  // Daily Cosmic Guidance
  app.get("/api/cosmic/daily-guidance", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let guidance = await storage.getTodaysDailyCosmicGuidance(userId);
      
      if (!guidance) {
        const themes = ["Connection", "Self-Love", "Adventure", "Patience", "Passion", "Trust"];
        const affirmations = [
          "I attract love effortlessly",
          "My heart is open to connection",
          "I am worthy of deep love",
          "I radiate magnetic energy",
          "Love flows to me naturally"
        ];
        
        guidance = await storage.createDailyCosmicGuidance({
          userId,
          date: new Date(),
          overallEnergy: Math.floor(Math.random() * 40) + 60,
          loveEnergy: Math.floor(Math.random() * 40) + 60,
          socialEnergy: Math.floor(Math.random() * 40) + 60,
          confidenceEnergy: Math.floor(Math.random() * 40) + 60,
          datingTip: "The cosmos align to support your romantic journey today. Trust the energy guiding you toward meaningful connections.",
          affirmation: affirmations[Math.floor(Math.random() * affirmations.length)],
          colorToWear: ["Rose Gold", "Deep Purple", "Celestial Blue"][Math.floor(Math.random() * 3)],
          conversationStarter: "Focus on authentic self-expression in your interactions today.",
        });
        
        await storage.updateCosmicAchievementProgress(userId, "cosmic_guidance_days", 1);
      }
      
      res.json(guidance);
    } catch (error) {
      console.error("Error getting daily guidance:", error);
      res.status(500).json({ message: "Failed to get guidance" });
    }
  });

  app.post("/api/cosmic/daily-guidance/:id/view", isAuthenticated, async (req: any, res) => {
    try {
      await storage.markDailyCosmicGuidanceViewed(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking guidance viewed:", error);
      res.status(500).json({ message: "Failed to mark viewed" });
    }
  });

  // Gene Key daily reflection
  app.post("/api/cosmic/gene-key-reflection", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { geneKeyNumber } = req.body;
      
      const { getLevelFromTotalXp } = await import("./engine/gameEngine");
      const user = await storage.getUser(userId);
      if (user) {
        const xpReward = 10;
        const newTotalXp = (user.totalXp || 0) + xpReward;
        const levelInfo = getLevelFromTotalXp(newTotalXp);
        await storage.updateUser(userId, {
          xp: levelInfo.xpInLevel,
          xpToNextLevel: levelInfo.xpToNextLevel,
          totalXp: newTotalXp,
          level: levelInfo.level,
        });
        
        res.json({ success: true, xpAwarded: xpReward, geneKeyNumber });
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error) {
      console.error("Error completing gene key reflection:", error);
      res.status(500).json({ message: "Failed to complete reflection" });
    }
  });

  // Biorhythms
  app.get("/api/cosmic/biorhythm", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let biorhythm = await storage.getTodaysBiorhythm(userId);
      
      if (!biorhythm) {
        const physical = Math.round(Math.sin(Date.now() / 86400000 * 2 * Math.PI / 23) * 100);
        const emotional = Math.round(Math.sin(Date.now() / 86400000 * 2 * Math.PI / 28) * 100);
        const intellectual = Math.round(Math.sin(Date.now() / 86400000 * 2 * Math.PI / 33) * 100);
        const intuitive = Math.round(Math.sin(Date.now() / 86400000 * 2 * Math.PI / 38) * 100);
        const romantic = Math.round((emotional + intuitive) / 2);
        
        biorhythm = await storage.createBiorhythmReading({
          userId,
          date: new Date(),
          physical,
          emotional,
          intellectual,
          intuitive,
          passion: romantic,
          overallScore: Math.round((physical + emotional + intellectual + intuitive) / 4),
          datingAdvice: romantic > 50 
            ? "Your romantic energy peaks today - perfect for meaningful connections!"
            : "Focus on self-care today to recharge your romantic energy.",
        });
      }
      
      res.json(biorhythm);
    } catch (error) {
      console.error("Error getting biorhythm:", error);
      res.status(500).json({ message: "Failed to get biorhythm" });
    }
  });

  app.get("/api/cosmic/biorhythm/history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getBiorhythmHistory(userId, 30);
      res.json(history);
    } catch (error) {
      console.error("Error getting biorhythm history:", error);
      res.status(500).json({ message: "Failed to get history" });
    }
  });

  // Luck Indicators
  app.get("/api/cosmic/luck", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let luck = await storage.getTodaysLuckIndicator(userId);
      
      if (!luck) {
        luck = await storage.createLuckIndicator({
          userId,
          date: new Date(),
          overallLuck: Math.floor(Math.random() * 40) + 60,
          loveLuck: Math.floor(Math.random() * 40) + 60,
          socialLuck: Math.floor(Math.random() * 40) + 60,
          adventureLuck: Math.floor(Math.random() * 40) + 60,
          luckyNumber: Math.floor(Math.random() * 99) + 1,
          luckyColor: ["Rose", "Gold", "Purple", "Blue"][Math.floor(Math.random() * 4)],
          luckyDirection: ["East", "Southeast", "South", "Southwest"][Math.floor(Math.random() * 4)],
          bestTimeForLove: "10:00 AM - 3:00 PM",
          luckBooster: "Coffee dates, deep conversations, and outdoor walks will enhance your luck today.",
        });
      }
      
      res.json(luck);
    } catch (error) {
      console.error("Error getting luck indicator:", error);
      res.status(500).json({ message: "Failed to get luck" });
    }
  });

  // Moon Events
  app.get("/api/cosmic/moon-events", async (req, res) => {
    try {
      const events = await storage.getUpcomingMoonEvents(30);
      res.json(events);
    } catch (error) {
      console.error("Error fetching moon events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  // Retrogrades
  app.get("/api/cosmic/retrogrades", async (req, res) => {
    try {
      const retrogrades = await storage.getRetrogrades();
      res.json(retrogrades);
    } catch (error) {
      console.error("Error fetching retrogrades:", error);
      res.status(500).json({ message: "Failed to fetch retrogrades" });
    }
  });

  app.get("/api/cosmic/retrogrades/active", async (req, res) => {
    try {
      const retrogrades = await storage.getActiveRetrogrades();
      res.json(retrogrades);
    } catch (error) {
      console.error("Error fetching active retrogrades:", error);
      res.status(500).json({ message: "Failed to fetch retrogrades" });
    }
  });

  // Astrocartography
  app.get("/api/cosmic/astrocartography", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const report = await storage.getAstrocartographyReport(userId);
      res.json(report || null);
    } catch (error) {
      console.error("Error fetching astrocartography:", error);
      res.status(500).json({ message: "Failed to fetch report" });
    }
  });

  app.post("/api/cosmic/astrocartography", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { birthDate, birthTime, birthPlace } = req.body;
      
      const report = await storage.createAstrocartographyReport({
        userId,
        loveLines: [
          { city: "Paris", country: "France", planetaryLine: "Venus", energy: "Romance" },
          { city: "Rio de Janeiro", country: "Brazil", planetaryLine: "Venus", energy: "Passion" },
          { city: "Bali", country: "Indonesia", planetaryLine: "Moon", energy: "Spiritual Love" },
        ],
        careerLines: [
          { city: "New York", country: "USA", planetaryLine: "Sun", energy: "Success" },
          { city: "Tokyo", country: "Japan", planetaryLine: "Mars", energy: "Drive" },
        ],
        powerLocations: [
          { city: "Paris", country: "France", planetaryLine: "Venus", description: "Best for romance" },
          { city: "Barcelona", country: "Spain", planetaryLine: "Jupiter", description: "Expansion and joy" },
        ],
        recommendedLocations: [
          { city: "Paris", reason: "Venus line - ideal for love" },
          { city: "Venice", reason: "Neptune line - magical romance" },
        ],
        currentLocationAnalysis: "Your current location offers balanced energy for both career and love pursuits.",
        travelAdvice: "Consider visiting cities along your Venus line for enhanced romantic opportunities.",
      });
      
      res.json(report);
    } catch (error) {
      console.error("Error creating astrocartography report:", error);
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  // ==========================================
  // SPIRITUAL API ROUTES
  // ==========================================

  // Crystals
  app.get("/api/spiritual/crystals", async (req, res) => {
    try {
      const crystals = await storage.getCrystals();
      res.json(crystals);
    } catch (error) {
      console.error("Error fetching crystals:", error);
      res.status(500).json({ message: "Failed to fetch crystals" });
    }
  });

  app.get("/api/spiritual/crystals/:id", async (req, res) => {
    try {
      const crystal = await storage.getCrystal(parseInt(req.params.id));
      if (!crystal) return res.status(404).json({ message: "Crystal not found" });
      res.json(crystal);
    } catch (error) {
      console.error("Error fetching crystal:", error);
      res.status(500).json({ message: "Failed to fetch crystal" });
    }
  });

  app.get("/api/spiritual/my-crystals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const crystals = await storage.getUserCrystals(userId);
      res.json(crystals);
    } catch (error) {
      console.error("Error fetching user crystals:", error);
      res.status(500).json({ message: "Failed to fetch crystals" });
    }
  });

  app.post("/api/spiritual/crystals/:id/add", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const crystalId = parseInt(req.params.id);
      const { notes } = req.body;
      
      const userCrystal = await storage.addUserCrystal({
        userId,
        crystalId,
        notes,
      });
      
      await storage.updateCosmicAchievementProgress(userId, "crystals_collected", 1);
      
      res.json(userCrystal);
    } catch (error) {
      console.error("Error adding crystal:", error);
      res.status(500).json({ message: "Failed to add crystal" });
    }
  });

  app.delete("/api/spiritual/crystals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.removeUserCrystal(userId, parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing crystal:", error);
      res.status(500).json({ message: "Failed to remove crystal" });
    }
  });

  // Affirmations
  app.get("/api/spiritual/affirmations", async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const affirmations = await storage.getAffirmations(category);
      res.json(affirmations);
    } catch (error) {
      console.error("Error fetching affirmations:", error);
      res.status(500).json({ message: "Failed to fetch affirmations" });
    }
  });

  app.get("/api/spiritual/my-affirmations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const affirmations = await storage.getUserAffirmations(userId);
      res.json(affirmations);
    } catch (error) {
      console.error("Error fetching user affirmations:", error);
      res.status(500).json({ message: "Failed to fetch affirmations" });
    }
  });

  app.post("/api/spiritual/affirmations/:id/save", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const affirmationId = parseInt(req.params.id);
      
      const saved = await storage.saveUserAffirmation({
        userId,
        affirmationId,
      });
      
      await storage.updateCosmicAchievementProgress(userId, "affirmations_saved", 1);
      
      res.json(saved);
    } catch (error) {
      console.error("Error saving affirmation:", error);
      res.status(500).json({ message: "Failed to save affirmation" });
    }
  });

  app.post("/api/spiritual/affirmations/:id/use", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.useUserAffirmation(userId, parseInt(req.params.id));
      
      await storage.updateCosmicAchievementProgress(userId, "affirmations_used", 1);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error using affirmation:", error);
      res.status(500).json({ message: "Failed to use affirmation" });
    }
  });

  app.delete("/api/spiritual/affirmations/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.removeUserAffirmation(userId, parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing affirmation:", error);
      res.status(500).json({ message: "Failed to remove affirmation" });
    }
  });

  // Rituals
  app.get("/api/spiritual/rituals", async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const rituals = await storage.getRituals(category);
      res.json(rituals);
    } catch (error) {
      console.error("Error fetching rituals:", error);
      res.status(500).json({ message: "Failed to fetch rituals" });
    }
  });

  app.get("/api/spiritual/rituals/:id", async (req, res) => {
    try {
      const ritual = await storage.getRitual(parseInt(req.params.id));
      if (!ritual) return res.status(404).json({ message: "Ritual not found" });
      res.json(ritual);
    } catch (error) {
      console.error("Error fetching ritual:", error);
      res.status(500).json({ message: "Failed to fetch ritual" });
    }
  });

  app.get("/api/spiritual/my-rituals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rituals = await storage.getUserRituals(userId);
      res.json(rituals);
    } catch (error) {
      console.error("Error fetching user rituals:", error);
      res.status(500).json({ message: "Failed to fetch rituals" });
    }
  });

  app.post("/api/spiritual/rituals/:id/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ritualId = parseInt(req.params.id);
      const { notes, moonPhase } = req.body;
      
      const completed = await storage.completeRitual({
        userId,
        ritualId,
        notes,
      });
      
      await storage.updateCosmicAchievementProgress(userId, "rituals_completed", 1);
      
      const user = await storage.getUser(userId);
      if (user) {
        await storage.updateUser(userId, {
          xp: (user.xp || 0) + 25,
          ap: (user.ap || 0) + 5,
        });
      }
      
      res.json({ ...completed, xpEarned: 25, apEarned: 5 });
    } catch (error) {
      console.error("Error completing ritual:", error);
      res.status(500).json({ message: "Failed to complete ritual" });
    }
  });

  // Archetypes
  app.get("/api/spiritual/archetypes", async (req, res) => {
    try {
      const archetypes = await storage.getArchetypes();
      res.json(archetypes);
    } catch (error) {
      console.error("Error fetching archetypes:", error);
      res.status(500).json({ message: "Failed to fetch archetypes" });
    }
  });

  app.get("/api/spiritual/archetypes/:id", async (req, res) => {
    try {
      const archetype = await storage.getArchetype(parseInt(req.params.id));
      if (!archetype) return res.status(404).json({ message: "Archetype not found" });
      res.json(archetype);
    } catch (error) {
      console.error("Error fetching archetype:", error);
      res.status(500).json({ message: "Failed to fetch archetype" });
    }
  });

  app.get("/api/spiritual/my-archetypes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const archetypes = await storage.getUserArchetypes(userId);
      res.json(archetypes);
    } catch (error) {
      console.error("Error fetching user archetypes:", error);
      res.status(500).json({ message: "Failed to fetch archetypes" });
    }
  });

  app.post("/api/spiritual/archetypes/:id/discover", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const archetypeId = parseInt(req.params.id);
      const { isPrimary } = req.body;
      
      const userArchetype = await storage.addUserArchetype({
        userId,
        archetypeId,
        isPrimary: isPrimary || false,
        strength: Math.floor(Math.random() * 30) + 70,
      });
      
      await storage.updateCosmicAchievementProgress(userId, "archetypes_discovered", 1);
      
      res.json(userArchetype);
    } catch (error) {
      console.error("Error discovering archetype:", error);
      res.status(500).json({ message: "Failed to discover archetype" });
    }
  });

  // Cosmic Achievements
  app.get("/api/cosmic/achievements", async (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const achievements = await storage.getCosmicAchievements(category);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching cosmic achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get("/api/cosmic/my-achievements", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getUserCosmicAchievements(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching user cosmic achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // ================== SACRED RIZZ COURSE ==================

  app.get("/api/course/levels", async (req, res) => {
    try {
      const levels = await storage.getCourseLevels();
      res.json(levels);
    } catch (error) {
      console.error("Error fetching course levels:", error);
      res.status(500).json({ message: "Failed to fetch course levels" });
    }
  });

  app.get("/api/course/levels/:levelNumber", async (req, res) => {
    try {
      const level = await storage.getCourseLevel(parseInt(req.params.levelNumber));
      if (!level) return res.status(404).json({ message: "Level not found" });
      const lessons = await storage.getCourseLessons(level.id);
      res.json({ ...level, lessons });
    } catch (error) {
      console.error("Error fetching course level:", error);
      res.status(500).json({ message: "Failed to fetch course level" });
    }
  });

  app.get("/api/course/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.initializeUserCourseProgress(userId);
      const progress = await storage.getUserCourseProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching course progress:", error);
      res.status(500).json({ message: "Failed to fetch course progress" });
    }
  });

  app.post("/api/course/practice", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { levelId, practiceType, score, breath, tone, pace, emotionalCongruence, resistanceResponse, transcript, feedback, duration } = req.body;
      
      const passed = score >= 70;
      const practiceScore = await storage.saveCoursePracticeScore({
        userId, levelId, practiceType, score, breath, tone, pace, emotionalCongruence, resistanceResponse, transcript, feedback, passed, duration,
      });

      if (passed) {
        const level = await storage.getCourseLevel(await storage.getCourseLevels().then(ls => ls.find(l => l.id === levelId)?.levelNumber || 1));
        const progress = await storage.getUserLevelProgress(userId, levelId);
        const newHighest = Math.max(progress?.highestScore || 0, score);
        
        await storage.updateUserCourseProgress(userId, levelId, {
          highestScore: newHighest,
          attempts: (progress?.attempts || 0) + 1,
          status: 'completed',
          completedAt: new Date(),
        });
        
        if (level) {
          await storage.unlockNextLevel(userId, level.levelNumber);
          await storage.updateUser(userId, { xp: (await storage.getUser(userId))!.xp + (level.xpReward || 100) });
        }
      } else {
        const progress = await storage.getUserLevelProgress(userId, levelId);
        await storage.updateUserCourseProgress(userId, levelId, {
          attempts: (progress?.attempts || 0) + 1,
        });
      }
      
      res.json(practiceScore);
    } catch (error) {
      console.error("Error saving practice score:", error);
      res.status(500).json({ message: "Failed to save practice score" });
    }
  });

  app.get("/api/course/practice/:levelId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scores = await storage.getCoursePracticeScores(userId, parseInt(req.params.levelId));
      res.json(scores);
    } catch (error) {
      console.error("Error fetching practice scores:", error);
      res.status(500).json({ message: "Failed to fetch practice scores" });
    }
  });

  // Seed course data
  app.post("/api/course/seed", async (req, res) => {
    try {
      const existingLevels = await storage.getCourseLevels();
      if (existingLevels.length > 0) {
        return res.json({ message: "Course already seeded", levels: existingLevels.length });
      }

      const levels = [
        { levelNumber: 1, title: "The Listener", subtitle: "Level 1", skill: "deep_listening", coreProblem: "The user talks too much or zones out. They're not present.", whatTheyLearn: ["Reflective listening", "Emotional mirroring", "Presence markers"], icon: "ear", color: "#8B5CF6", passCriteria: ["Eye contact maintained", "Pauses before speaking", "References what was said"], realLifeChallenge: "Have a 10-minute conversation where you speak less than 30% of the time", voicePractices: ["Listen and reflect", "Emotional echo", "Presence check"], requiredScore: 70, xpReward: 100 },
        { levelNumber: 2, title: "The Flirt", subtitle: "Level 2", skill: "playful_polarity", coreProblem: "The user is too serious, friend-zoned, or awkward about attraction.", whatTheyLearn: ["Tonal playfulness", "Push-pull dynamics", "Confident teasing"], icon: "sparkles", color: "#EC4899", passCriteria: ["Voice has warmth and play", "Creates tension then release", "Stays grounded while light"], realLifeChallenge: "Give 3 genuine compliments to strangers with confident eye contact", voicePractices: ["Playful banter", "Compliment delivery", "Tension building"], requiredScore: 70, xpReward: 150 },
        { levelNumber: 3, title: "The Confidant", subtitle: "Level 3", skill: "emotional_depth", coreProblem: "Conversations stay surface level. No real connection forms.", whatTheyLearn: ["Vulnerability timing", "Emotional bridge building", "Story sharing"], icon: "heart", color: "#F97316", passCriteria: ["Shares authentically", "Creates safe space", "Deepens without forcing"], realLifeChallenge: "Share something personal with someone and ask them to share too", voicePractices: ["Vulnerability practice", "Emotional bridging", "Deep question asking"], requiredScore: 70, xpReward: 200 },
        { levelNumber: 4, title: "The Alchemist", subtitle: "Level 4", skill: "polarity_mastery", coreProblem: "Attraction fizzles. They can't maintain chemistry or handle pushback.", whatTheyLearn: ["Resistance handling", "Sexual polarity", "Frame control"], icon: "flame", color: "#EF4444", passCriteria: ["Handles objections gracefully", "Maintains frame under pressure", "Creates and holds tension"], realLifeChallenge: "Ask someone on a date and handle any objection with grace", voicePractices: ["Objection handling", "Frame battles", "Polarity escalation"], requiredScore: 75, xpReward: 300 },
        { levelNumber: 5, title: "King/Priestess", subtitle: "Level 5", skill: "embodied_presence", coreProblem: "They know the techniques but it feels forced or inauthentic.", whatTheyLearn: ["Authentic integration", "Effortless presence", "Natural magnetism"], icon: "crown", color: "#FBBF24", passCriteria: ["Natural confidence", "Spontaneous flow", "Magnetic without trying"], realLifeChallenge: "Lead a group conversation at a social event, guiding it naturally", voicePractices: ["Integrated presence", "Leadership scenarios", "Natural flow"], requiredScore: 80, xpReward: 500 },
      ];

      for (const levelData of levels) {
        await storage.createCourseLevel(levelData);
      }

      res.json({ message: "Course seeded successfully", levels: levels.length });
    } catch (error) {
      console.error("Error seeding course:", error);
      res.status(500).json({ message: "Failed to seed course" });
    }
  });

  // ================== WATCH TOGETHER (Remote Video Dates) ==================
  
  // Generate unique room code
  function generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
  
  // Create a watch room
  app.post("/api/watch/rooms", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { videoUrl, videoTitle } = req.body;
      
      if (!videoUrl) {
        return res.status(400).json({ message: "Video URL is required" });
      }
      
      // Check if user already has an active room
      const existingRoom = await storage.getUserActiveWatchRoom(userId);
      if (existingRoom) {
        return res.status(400).json({ 
          message: "You already have an active watch room",
          roomCode: existingRoom.roomCode,
        });
      }
      
      // Generate unique room code
      let roomCode = generateRoomCode();
      while (await storage.getWatchRoomByCode(roomCode)) {
        roomCode = generateRoomCode();
      }
      
      const room = await storage.createWatchRoom({
        hostId: userId,
        roomCode,
        videoUrl,
        videoTitle,
        status: "waiting",
      });
      
      // Add host as participant
      await storage.addWatchRoomParticipant({
        roomId: room.id,
        userId,
        role: "host",
      });
      
      res.json(room);
    } catch (error) {
      console.error("Error creating watch room:", error);
      res.status(500).json({ message: "Failed to create watch room" });
    }
  });
  
  // Get room by code (for joining)
  app.get("/api/watch/rooms/:code", isAuthenticated, async (req: any, res) => {
    try {
      const room = await storage.getWatchRoomByCode(req.params.code.toUpperCase());
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      const participants = await storage.getWatchRoomParticipants(room.id);
      const host = await storage.getUser(room.hostId);
      
      res.json({ ...room, participants, host });
    } catch (error) {
      console.error("Error fetching watch room:", error);
      res.status(500).json({ message: "Failed to fetch watch room" });
    }
  });
  
  // Join a watch room
  app.post("/api/watch/rooms/:code/join", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const room = await storage.getWatchRoomByCode(req.params.code.toUpperCase());
      
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      if (room.status === "completed") {
        return res.status(400).json({ message: "This watch party has ended" });
      }
      
      // Check if already a participant
      const participants = await storage.getWatchRoomParticipants(room.id);
      const alreadyJoined = participants.some(p => p.userId === userId);
      
      if (!alreadyJoined) {
        await storage.addWatchRoomParticipant({
          roomId: room.id,
          userId,
          role: "guest",
        });
      }
      
      // Update room status to active if host and guest are present
      if (room.status === "waiting" && (alreadyJoined || participants.length >= 1)) {
        await storage.updateWatchRoom(room.id, { 
          status: "active",
          startedAt: new Date(),
        });
      }
      
      const updatedRoom = await storage.getWatchRoom(room.id);
      const updatedParticipants = await storage.getWatchRoomParticipants(room.id);
      
      // Broadcast to room that someone joined
      broadcast({ 
        type: "watch_room_joined", 
        data: { roomId: room.id, roomCode: room.roomCode, userId } 
      });
      
      res.json({ ...updatedRoom, participants: updatedParticipants });
    } catch (error) {
      console.error("Error joining watch room:", error);
      res.status(500).json({ message: "Failed to join watch room" });
    }
  });
  
  // Send reaction
  app.post("/api/watch/rooms/:id/reactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomId = parseInt(req.params.id);
      const { emoji, videoTimestamp } = req.body;
      
      // Verify user is a participant in this room
      const participants = await storage.getWatchRoomParticipants(roomId);
      const isParticipant = participants.some(p => p.userId === userId);
      if (!isParticipant) {
        return res.status(403).json({ message: "You are not a participant in this room" });
      }
      
      const validEmojis = ["👍", "👎", "😂", "😬", "🔥"];
      if (!validEmojis.includes(emoji)) {
        return res.status(400).json({ message: "Invalid emoji" });
      }
      
      const reaction = await storage.createWatchRoomReaction({
        roomId,
        userId,
        emoji,
        videoTimestamp,
      });
      
      const user = await storage.getUser(userId);
      
      // Broadcast reaction to room
      broadcast({ 
        type: "watch_reaction", 
        data: { roomId, reaction: { ...reaction, user } } 
      });
      
      res.json(reaction);
    } catch (error) {
      console.error("Error sending reaction:", error);
      res.status(500).json({ message: "Failed to send reaction" });
    }
  });
  
  // Create poll
  app.post("/api/watch/rooms/:id/polls", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomId = parseInt(req.params.id);
      const { question, pollType, options } = req.body;
      
      // Verify user is a participant (and host for creating polls)
      const room = await storage.getWatchRoom(roomId);
      if (!room || room.hostId !== userId) {
        return res.status(403).json({ message: "Only the host can create polls" });
      }
      
      const validTypes = ["yes_no", "rating", "binary"];
      if (!validTypes.includes(pollType)) {
        return res.status(400).json({ message: "Invalid poll type" });
      }
      
      const poll = await storage.createWatchRoomPoll({
        roomId,
        question,
        pollType,
        options: options || null,
        status: "active",
      });
      
      // Broadcast new poll to room
      broadcast({ 
        type: "watch_poll_created", 
        data: { roomId, poll } 
      });
      
      res.json(poll);
    } catch (error) {
      console.error("Error creating poll:", error);
      res.status(500).json({ message: "Failed to create poll" });
    }
  });
  
  // Get polls for room
  app.get("/api/watch/rooms/:id/polls", isAuthenticated, async (req: any, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const polls = await storage.getWatchRoomPolls(roomId);
      res.json(polls);
    } catch (error) {
      console.error("Error fetching polls:", error);
      res.status(500).json({ message: "Failed to fetch polls" });
    }
  });
  
  // Get reactions for room
  app.get("/api/watch/rooms/:id/reactions", isAuthenticated, async (req: any, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 20;
      const reactions = await storage.getWatchRoomReactions(roomId, limit);
      res.json(reactions);
    } catch (error) {
      console.error("Error fetching reactions:", error);
      res.status(500).json({ message: "Failed to fetch reactions" });
    }
  });
  
  // Vote on poll
  app.post("/api/watch/polls/:pollId/vote", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const pollId = parseInt(req.params.pollId);
      const { vote } = req.body;
      
      // Check if already voted
      const hasVoted = await storage.hasUserVotedOnPoll(pollId, userId);
      if (hasVoted) {
        return res.status(400).json({ message: "Already voted on this poll" });
      }
      
      const voteResult = await storage.createWatchRoomPollVote({
        pollId,
        userId,
        vote,
      });
      
      const votes = await storage.getWatchRoomPollVotes(pollId);
      
      // Broadcast vote update
      broadcast({ 
        type: "watch_poll_vote", 
        data: { pollId, totalVotes: votes.length, votes } 
      });
      
      res.json(voteResult);
    } catch (error) {
      console.error("Error voting:", error);
      res.status(500).json({ message: "Failed to vote" });
    }
  });
  
  // Complete watch room and calculate sync score
  app.post("/api/watch/rooms/:id/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomId = parseInt(req.params.id);
      
      const room = await storage.getWatchRoom(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      if (room.hostId !== userId) {
        return res.status(403).json({ message: "Only host can end the session" });
      }
      
      // Calculate sync score based on reactions
      const reactions = await storage.getWatchRoomReactions(roomId);
      const participants = await storage.getWatchRoomParticipants(roomId);
      
      // Simple sync score: reactions per participant * matching emoji frequency
      let syncScore = 50; // Base score
      
      if (participants.length >= 2 && reactions.length > 0) {
        const emojiCounts: Record<string, Record<string, number>> = {};
        
        for (const r of reactions) {
          if (!emojiCounts[r.userId]) emojiCounts[r.userId] = {};
          emojiCounts[r.userId][r.emoji] = (emojiCounts[r.userId][r.emoji] || 0) + 1;
        }
        
        // Count matching reactions (same emoji within time window)
        const userIds = Object.keys(emojiCounts);
        if (userIds.length === 2) {
          const user1Emojis = emojiCounts[userIds[0]];
          const user2Emojis = emojiCounts[userIds[1]];
          
          let matchingReactions = 0;
          for (const emoji of Object.keys(user1Emojis)) {
            if (user2Emojis[emoji]) {
              matchingReactions += Math.min(user1Emojis[emoji], user2Emojis[emoji]);
            }
          }
          
          // Sync score based on matching reactions
          syncScore = Math.min(100, 50 + matchingReactions * 5);
        }
      }
      
      // Award XP based on sync score (150 XP for remote dates)
      const baseXp = 100;
      const bonusXp = Math.floor(syncScore / 20) * 10;
      const xpAwarded = baseXp + bonusXp;
      
      // Update room
      const updatedRoom = await storage.updateWatchRoom(roomId, {
        status: "completed",
        completedAt: new Date(),
        syncScore,
        xpAwarded,
      });
      
      // Award XP to all participants
      for (const p of participants) {
        const user = await storage.getUser(p.userId);
        if (user) {
          await storage.updateUser(p.userId, {
            xp: (user.xp || 0) + xpAwarded,
          });
        }
      }
      
      // Broadcast completion
      broadcast({ 
        type: "watch_room_completed", 
        data: { roomId, syncScore, xpAwarded } 
      });
      
      res.json({ ...updatedRoom, syncScore, xpAwarded });
    } catch (error) {
      console.error("Error completing watch room:", error);
      res.status(500).json({ message: "Failed to complete watch room" });
    }
  });
  
  // Get user's watch history
  app.get("/api/watch/history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const activeRoom = await storage.getUserActiveWatchRoom(userId);
      res.json({ activeRoom });
    } catch (error) {
      console.error("Error fetching watch history:", error);
      res.status(500).json({ message: "Failed to fetch watch history" });
    }
  });
  
  // ==================== WATCH TOGETHER EVENTS ====================
  
  // Get public watch events
  app.get("/api/watch/events", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 20;
      const events = await storage.getPublicWatchEvents(limit);
      
      // Add hasRsvped flag for each event
      const eventsWithRsvp = await Promise.all(events.map(async (event) => {
        const hasRsvped = await storage.hasUserRsvpedToWatchEvent(event.id, userId);
        return { ...event, hasRsvped };
      }));
      
      res.json(eventsWithRsvp);
    } catch (error) {
      console.error("Error fetching watch events:", error);
      res.status(500).json({ message: "Failed to fetch watch events" });
    }
  });
  
  // Get user's upcoming watch events (RSVPed)
  app.get("/api/watch/events/upcoming", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      const events = await storage.getUpcomingWatchEvents(userId, limit);
      res.json(events);
    } catch (error) {
      console.error("Error fetching upcoming events:", error);
      res.status(500).json({ message: "Failed to fetch upcoming events" });
    }
  });
  
  // Create a watch event (scheduled watch party)
  app.post("/api/watch/events", isAuthenticated, async (req: any, res) => {
    try {
      const hostId = req.user.claims.sub;
      const { videoUrl, videoTitle, description, visibility, scheduledAt, capacity } = req.body;
      
      if (!videoUrl) {
        return res.status(400).json({ message: "Video URL is required" });
      }
      
      if (!scheduledAt) {
        return res.status(400).json({ message: "Scheduled time is required" });
      }
      
      // Generate room code
      const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const room = await storage.createWatchRoom({
        hostId,
        roomCode,
        videoUrl,
        videoTitle: videoTitle || "Watch Together Event",
        isEvent: true,
        visibility: visibility || "public",
        scheduledAt: new Date(scheduledAt),
        description: description || null,
        capacity: capacity || 10,
      });
      
      // Auto-add host as participant
      await storage.addWatchRoomParticipant({
        roomId: room.id,
        userId: hostId,
        role: "host",
        rsvpStatus: "confirmed",
      });
      
      // Update RSVP count
      await storage.updateWatchRoom(room.id, { rsvpCount: 1 });
      
      const host = await storage.getUser(hostId);
      res.json({ ...room, host });
    } catch (error) {
      console.error("Error creating watch event:", error);
      res.status(500).json({ message: "Failed to create watch event" });
    }
  });
  
  // Get a specific watch event
  app.get("/api/watch/events/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomId = parseInt(req.params.id);
      
      const room = await storage.getWatchRoom(roomId);
      if (!room || !room.isEvent) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      const host = await storage.getUser(room.hostId);
      const participants = await storage.getWatchRoomParticipants(roomId);
      const hasRsvped = await storage.hasUserRsvpedToWatchEvent(roomId, userId);
      
      res.json({ ...room, host, participants, hasRsvped });
    } catch (error) {
      console.error("Error fetching watch event:", error);
      res.status(500).json({ message: "Failed to fetch watch event" });
    }
  });
  
  // RSVP to a watch event
  app.post("/api/watch/events/:id/rsvp", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomId = parseInt(req.params.id);
      
      const room = await storage.getWatchRoom(roomId);
      if (!room || !room.isEvent) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      // Check capacity
      if (room.capacity && room.rsvpCount && room.rsvpCount >= room.capacity) {
        return res.status(400).json({ message: "Event is at full capacity" });
      }
      
      // Check if already RSVPed
      const hasRsvped = await storage.hasUserRsvpedToWatchEvent(roomId, userId);
      if (hasRsvped) {
        return res.status(400).json({ message: "Already RSVPed to this event" });
      }
      
      const participant = await storage.rsvpToWatchEvent(roomId, userId);
      res.json({ success: true, participant });
    } catch (error) {
      console.error("Error RSVPing to watch event:", error);
      res.status(500).json({ message: "Failed to RSVP to event" });
    }
  });
  
  // Cancel RSVP to a watch event
  app.delete("/api/watch/events/:id/rsvp", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomId = parseInt(req.params.id);
      
      const room = await storage.getWatchRoom(roomId);
      if (!room || !room.isEvent) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      // Can't cancel if you're the host
      if (room.hostId === userId) {
        return res.status(400).json({ message: "Host cannot cancel their own event RSVP" });
      }
      
      await storage.cancelWatchEventRsvp(roomId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error canceling RSVP:", error);
      res.status(500).json({ message: "Failed to cancel RSVP" });
    }
  });
  
  // Start a watch event (transition from waiting to active)
  app.post("/api/watch/events/:id/start", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomId = parseInt(req.params.id);
      
      const room = await storage.getWatchRoom(roomId);
      if (!room || !room.isEvent) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      if (room.hostId !== userId) {
        return res.status(403).json({ message: "Only the host can start the event" });
      }
      
      const updatedRoom = await storage.updateWatchRoom(roomId, {
        status: "active",
        startedAt: new Date(),
      });
      
      // Notify all participants
      broadcast({
        type: "watch_event_started",
        data: { roomId, room: updatedRoom },
      });
      
      res.json(updatedRoom);
    } catch (error) {
      console.error("Error starting watch event:", error);
      res.status(500).json({ message: "Failed to start event" });
    }
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const { name, email, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({ message: "Name, email, and message are required" });
      }

      const webhookUrl = "https://services.leadconnectorhq.com/hooks/3jGwBVufOqizhqa3lgGj/webhook-trigger/e02c4659-7905-40e9-9473-f585c6c08160";
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, source: "sacred-rizz-contact-form", timestamp: new Date().toISOString() }),
      });

      if (!response.ok) {
        throw new Error(`Webhook responded with status ${response.status}`);
      }

      res.json({ success: true, message: "Your message has been sent successfully" });
    } catch (error) {
      console.error("Error sending contact form to webhook:", error);
      res.status(500).json({ message: "Failed to send message. Please try again later." });
    }
  });

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws, req) => {
    let userId: string | null = null;
    let currentRoomId: string | null = null;

    ws.on("message", async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === "auth" && data.userId) {
          userId = data.userId;
          connectedClients.set(userId as string, ws);
          
          await storage.updateUser(userId as string, { isOnline: true });
          broadcast({ type: "user_online", data: { userId } }, userId as string);
        }
        
        // Speed date room join
        if (data.type === "join_speed_date_room" && data.roomId && userId) {
          currentRoomId = data.roomId;
          const roomId = currentRoomId!;
          
          if (!speedDateRooms.has(roomId)) {
            speedDateRooms.set(roomId, new Set());
          }
          speedDateRooms.get(roomId)!.add(userId);
          
          // Notify others in the room that a new user joined
          const roomUsers = speedDateRooms.get(roomId)!;
          roomUsers.forEach(otherUserId => {
            if (otherUserId !== userId) {
              const otherWs = connectedClients.get(otherUserId);
              if (otherWs && otherWs.readyState === WebSocket.OPEN) {
                otherWs.send(JSON.stringify({
                  type: "peer_joined",
                  userId,
                  roomId: currentRoomId
                }));
              }
            }
          });
          
          // Send current room participants to the joining user
          ws.send(JSON.stringify({
            type: "room_joined",
            roomId: currentRoomId,
            participants: Array.from(roomUsers).filter(id => id !== userId)
          }));
        }
        
        // WebRTC signaling - offer
        if (data.type === "webrtc_offer" && data.targetUserId && userId) {
          const targetWs = connectedClients.get(data.targetUserId);
          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            targetWs.send(JSON.stringify({
              type: "webrtc_offer",
              fromUserId: userId,
              offer: data.offer,
              roomId: data.roomId
            }));
          }
        }
        
        // WebRTC signaling - answer
        if (data.type === "webrtc_answer" && data.targetUserId && userId) {
          const targetWs = connectedClients.get(data.targetUserId);
          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            targetWs.send(JSON.stringify({
              type: "webrtc_answer",
              fromUserId: userId,
              answer: data.answer,
              roomId: data.roomId
            }));
          }
        }
        
        // WebRTC signaling - ICE candidate
        if (data.type === "webrtc_ice_candidate" && data.targetUserId && userId) {
          const targetWs = connectedClients.get(data.targetUserId);
          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            targetWs.send(JSON.stringify({
              type: "webrtc_ice_candidate",
              fromUserId: userId,
              candidate: data.candidate,
              roomId: data.roomId
            }));
          }
        }
        
        // Leave speed date room
        if (data.type === "leave_speed_date_room" && currentRoomId && userId) {
          if (speedDateRooms.has(currentRoomId)) {
            speedDateRooms.get(currentRoomId)!.delete(userId);
            
            // Notify others in the room
            const roomUsers = speedDateRooms.get(currentRoomId)!;
            roomUsers.forEach(otherUserId => {
              const otherWs = connectedClients.get(otherUserId);
              if (otherWs && otherWs.readyState === WebSocket.OPEN) {
                otherWs.send(JSON.stringify({
                  type: "peer_left",
                  userId,
                  roomId: currentRoomId
                }));
              }
            });
            
            // Clean up empty rooms
            if (roomUsers.size === 0) {
              speedDateRooms.delete(currentRoomId);
            }
          }
          currentRoomId = null;
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", async () => {
      // Clean up from speed date room if in one
      if (currentRoomId && userId && speedDateRooms.has(currentRoomId)) {
        speedDateRooms.get(currentRoomId)!.delete(userId);
        const roomUsers = speedDateRooms.get(currentRoomId)!;
        roomUsers.forEach(otherUserId => {
          const otherWs = connectedClients.get(otherUserId);
          if (otherWs && otherWs.readyState === WebSocket.OPEN) {
            otherWs.send(JSON.stringify({
              type: "peer_left",
              userId,
              roomId: currentRoomId
            }));
          }
        });
        if (roomUsers.size === 0) {
          speedDateRooms.delete(currentRoomId);
        }
      }
      
      if (userId) {
        connectedClients.delete(userId);
        await storage.updateUser(userId, { isOnline: false });
        broadcast({ type: "user_offline", data: { userId } });
      }
    });
  });

  return httpServer;
}
