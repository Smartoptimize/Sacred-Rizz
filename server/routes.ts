import type { Express } from "express";
import type { Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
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

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  await setupAuth(app);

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
      const { username, bio } = req.body;
      const user = await storage.updateUser(userId, { username, bio });
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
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
      await storage.createActivity({
        userId: followerId,
        type: "follow",
        targetId: null,
        targetType: "user",
        metadata: { followingId },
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

  // Reaction routes
  app.post("/api/reactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { scoreId, type } = req.body;
      
      const reaction = await storage.addReaction({ userId, scoreId, type });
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

  // Premium Text Conversations routes
  app.get("/api/premium/text-conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (user?.tier !== "premium" && user?.tier !== "yearly" && user?.tier !== "monthly") {
        return res.status(403).json({ message: "Premium feature" });
      }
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
      const user = await storage.getUser(userId);
      if (user?.tier !== "premium" && user?.tier !== "yearly" && user?.tier !== "monthly") {
        return res.status(403).json({ message: "Premium feature" });
      }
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
      const user = await storage.getUser(userId);
      if (user?.tier !== "premium" && user?.tier !== "yearly" && user?.tier !== "monthly") {
        return res.status(403).json({ message: "Premium feature" });
      }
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
      const user = await storage.getUser(userId);
      if (user?.tier !== "premium" && user?.tier !== "yearly" && user?.tier !== "monthly") {
        return res.status(403).json({ message: "Premium feature" });
      }
      const { conversationId, content, sender } = req.body;
      
      // Generate AI analysis for incoming messages
      let sentimentScore = Math.floor(Math.random() * 40) + 40;
      let sentimentAnalysis = null;
      let suggestedReply = null;
      let replyReasoning = null;
      
      if (sender === "them") {
        sentimentAnalysis = {
          insight: "They seem interested! The message shows openness and curiosity. This is a good sign.",
          tone: "Warm and engaging",
          interest: "Medium-high"
        };
        suggestedReply = "That sounds amazing! I'd love to hear more about it over coffee sometime 😊";
        replyReasoning = "Keep the conversation light but hint at meeting in person. This moves you up the conversation ladder.";
        sentimentScore = Math.floor(Math.random() * 30) + 60;
      }
      
      const message = await storage.createTextMessage({
        conversationId,
        content,
        sender,
        sentimentScore,
        sentimentAnalysis,
        suggestedReply,
        replyReasoning,
        conversationLadderStep: 1,
      });
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Premium Date Evaluations routes
  app.get("/api/premium/date-evaluations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (user?.tier !== "premium" && user?.tier !== "yearly" && user?.tier !== "monthly") {
        return res.status(403).json({ message: "Premium feature" });
      }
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
      const user = await storage.getUser(userId);
      if (user?.tier !== "premium" && user?.tier !== "yearly" && user?.tier !== "monthly") {
        return res.status(403).json({ message: "Premium feature" });
      }
      
      const successRating = Math.floor((req.body.overallRating + req.body.connectionRating + req.body.chemistryRating) / 3);
      const saphiraAnalysis = `Based on your ratings, this date with ${req.body.dateWith} at ${req.body.dateLocation} showed ${successRating > 6 ? "strong potential" : "areas for growth"}. Your conversation rating of ${req.body.conversationRating}/10 suggests ${req.body.conversationRating > 6 ? "good verbal chemistry" : "some room to improve your conversation flow"}.`;
      const saphiraAdvice = req.body.overallRating > 6 
        ? "Consider following up within 24-48 hours. Keep the momentum going with a casual message referencing something specific from your date."
        : "Take time to reflect on what felt off. Focus on being more present and curious in your next interaction.";
      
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
      const user = await storage.getUser(userId);
      if (user?.tier !== "premium" && user?.tier !== "yearly" && user?.tier !== "monthly") {
        return res.status(403).json({ message: "Premium feature" });
      }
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
      const user = await storage.getUser(userId);
      if (user?.tier !== "premium" && user?.tier !== "yearly" && user?.tier !== "monthly") {
        return res.status(403).json({ message: "Premium feature" });
      }
      const { evaluationId, content } = req.body;
      
      // Save user message
      await storage.createDateEvalMessage({
        evaluationId,
        role: "user",
        content,
      });
      
      // Generate Saphira's response
      const saphiraResponse = generateSaphiraResponse(content);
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

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws, req) => {
    let userId: string | null = null;

    ws.on("message", async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === "auth" && data.userId) {
          userId = data.userId;
          connectedClients.set(userId as string, ws);
          
          await storage.updateUser(userId as string, { isOnline: true });
          broadcast({ type: "user_online", data: { userId } }, userId as string);
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", async () => {
      if (userId) {
        connectedClients.delete(userId);
        await storage.updateUser(userId, { isOnline: false });
        broadcast({ type: "user_offline", data: { userId } });
      }
    });
  });

  return httpServer;
}
