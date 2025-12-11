import { sql, relations } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// Users table - Required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  username: varchar("username").unique(),
  bio: text("bio"),
  title: varchar("title").default("Aspiring Charmer"),
  level: integer("level").default(1),
  xp: integer("xp").default(0),
  xpToNextLevel: integer("xp_to_next_level").default(100),
  totalXp: integer("total_xp").default(0),
  ap: integer("ap").default(100),
  streak: integer("streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  lastPlayedAt: timestamp("last_played_at"),
  totalSessions: integer("total_sessions").default(0),
  highestScore: integer("highest_score").default(0),
  avgScore: integer("avg_score").default(0),
  perfectScores: integer("perfect_scores").default(0),
  tier: varchar("tier").default("free"),
  prestigeLevel: integer("prestige_level").default(0),
  godModeActive: boolean("god_mode_active").default(false),
  godModeExpires: timestamp("god_mode_expires"),
  dailyBonusClaimed: boolean("daily_bonus_claimed").default(false),
  dailyBonusDay: integer("daily_bonus_day").default(0),
  lastDailyBonusAt: timestamp("last_daily_bonus_at"),
  currentCombo: integer("current_combo").default(0),
  highestCombo: integer("highest_combo").default(0),
  isOnline: boolean("is_online").default(false),
  lastActive: timestamp("last_active").defaultNow(),
  referralCode: varchar("referral_code").unique(),
  referredBy: varchar("referred_by").references(() => users.id),
  referralCount: integer("referral_count").default(0),
  referralXpEarned: integer("referral_xp_earned").default(0),
  referralApEarned: integer("referral_ap_earned").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  scores: many(rizzScores),
  achievements: many(userAchievements),
  followers: many(follows, { relationName: "following" }),
  following: many(follows, { relationName: "followers" }),
  sentChallenges: many(challenges, { relationName: "challenger" }),
  receivedChallenges: many(challenges, { relationName: "challenged" }),
  clubMemberships: many(clubMembers),
  activities: many(activities),
  reactions: many(reactions),
  comments: many(comments),
}));

// Rizz Scores - Session results
export const rizzScores = pgTable("rizz_scores", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  score: integer("score").notNull(),
  confidence: integer("confidence").default(0),
  warmth: integer("warmth").default(0),
  playfulness: integer("playfulness").default(0),
  courage: integer("courage").default(0),
  presence: integer("presence").default(0),
  transcript: text("transcript"),
  saphiraFeedback: text("saphira_feedback"),
  duration: integer("duration").default(0),
  mode: varchar("mode").default("classic"),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rizzScoresRelations = relations(rizzScores, ({ one, many }) => ({
  user: one(users, {
    fields: [rizzScores.userId],
    references: [users.id],
  }),
  reactions: many(reactions),
  comments: many(comments),
}));

// Achievements - Master list
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  icon: varchar("icon").default("🏆"),
  rarity: varchar("rarity").default("common"),
  xpReward: integer("xp_reward").default(100),
});

// User Achievements - Unlocked achievements
export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementId: integer("achievement_id").notNull().references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, {
    fields: [userAchievements.userId],
    references: [users.id],
  }),
  achievement: one(achievements, {
    fields: [userAchievements.achievementId],
    references: [achievements.id],
  }),
}));

// Follows - Social connections
export const follows = pgTable("follows", {
  id: serial("id").primaryKey(),
  followerId: varchar("follower_id").notNull().references(() => users.id),
  followingId: varchar("following_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, {
    fields: [follows.followerId],
    references: [users.id],
    relationName: "followers",
  }),
  following: one(users, {
    fields: [follows.followingId],
    references: [users.id],
    relationName: "following",
  }),
}));

// Challenges - Rizz Duels
export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  challengerId: varchar("challenger_id").notNull().references(() => users.id),
  challengedId: varchar("challenged_id").notNull().references(() => users.id),
  status: varchar("status").default("pending"),
  challengerScoreId: integer("challenger_score_id"),
  challengedScoreId: integer("challenged_score_id"),
  winnerId: varchar("winner_id"),
  mode: varchar("mode").default("classic"),
  stakes: integer("stakes").default(50),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const challengesRelations = relations(challenges, ({ one }) => ({
  challenger: one(users, {
    fields: [challenges.challengerId],
    references: [users.id],
    relationName: "challenger",
  }),
  challenged: one(users, {
    fields: [challenges.challengedId],
    references: [users.id],
    relationName: "challenged",
  }),
}));

// Clubs - Community groups
export const clubs = pgTable("clubs", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull().unique(),
  description: text("description"),
  icon: varchar("icon").default("⚡"),
  color: varchar("color").default("#F04D98"),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  isPublic: boolean("is_public").default(true),
  memberCount: integer("member_count").default(0),
  totalXp: integer("total_xp").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clubsRelations = relations(clubs, ({ one, many }) => ({
  owner: one(users, {
    fields: [clubs.ownerId],
    references: [users.id],
  }),
  members: many(clubMembers),
}));

// Club Members
export const clubMembers = pgTable("club_members", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").notNull().references(() => clubs.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").default("member"),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const clubMembersRelations = relations(clubMembers, ({ one }) => ({
  club: one(clubs, {
    fields: [clubMembers.clubId],
    references: [clubs.id],
  }),
  user: one(users, {
    fields: [clubMembers.userId],
    references: [users.id],
  }),
}));

// Activities - Community feed
export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(),
  targetId: integer("target_id"),
  targetType: varchar("target_type"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, {
    fields: [activities.userId],
    references: [users.id],
  }),
}));

// Reactions - Fire, heart, etc on scores
export const reactions = pgTable("reactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  scoreId: integer("score_id").notNull().references(() => rizzScores.id),
  type: varchar("type").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reactionsRelations = relations(reactions, ({ one }) => ({
  user: one(users, {
    fields: [reactions.userId],
    references: [users.id],
  }),
  score: one(rizzScores, {
    fields: [reactions.scoreId],
    references: [rizzScores.id],
  }),
}));

// Comments on scores
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  scoreId: integer("score_id").notNull().references(() => rizzScores.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const commentsRelations = relations(comments, ({ one }) => ({
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  score: one(rizzScores, {
    fields: [comments.scoreId],
    references: [rizzScores.id],
  }),
}));

// Muses - AI personality modes
export const muses = pgTable("muses", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  personality: text("personality"),
  welcomeLine: text("welcome_line"),
  apCost: integer("ap_cost").default(0),
  tier: varchar("tier").default("free"),
  icon: varchar("icon").default("✨"),
  isActive: boolean("is_active").default(true),
});

// Daily Rewards - Login bonuses
export const dailyRewards = pgTable("daily_rewards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  day: integer("day").notNull(),
  xpReward: integer("xp_reward").default(0),
  apReward: integer("ap_reward").default(0),
  bonusType: varchar("bonus_type"),
  claimedAt: timestamp("claimed_at").defaultNow(),
});

// Quests - Daily/Weekly challenges
export const quests = pgTable("quests", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  type: varchar("type").default("daily"),
  requirement: integer("requirement").default(1),
  xpReward: integer("xp_reward").default(50),
  apReward: integer("ap_reward").default(10),
  icon: varchar("icon").default("⭐"),
  isActive: boolean("is_active").default(true),
});

// User Quest Progress
export const userQuests = pgTable("user_quests", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  questId: integer("quest_id").notNull().references(() => quests.id),
  progress: integer("progress").default(0),
  completed: boolean("completed").default(false),
  claimedAt: timestamp("claimed_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Power-ups and Boosts
export const powerUps = pgTable("power_ups", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  type: varchar("type").default("xp_boost"),
  multiplier: integer("multiplier").default(2),
  duration: integer("duration").default(3600),
  apCost: integer("ap_cost").default(100),
  icon: varchar("icon").default("⚡"),
  tier: varchar("tier").default("free"),
});

// User Active Power-ups
export const userPowerUps = pgTable("user_power_ups", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  powerUpId: integer("power_up_id").notNull().references(() => powerUps.id),
  activatedAt: timestamp("activated_at").defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

// Titles - Unlockable titles
export const titles = pgTable("titles", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  requirement: varchar("requirement"),
  levelRequired: integer("level_required").default(1),
  icon: varchar("icon").default("👑"),
  rarity: varchar("rarity").default("common"),
});

// User Titles
export const userTitles = pgTable("user_titles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  titleId: integer("title_id").notNull().references(() => titles.id),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

// Combo/Streak Multipliers
export const comboStreaks = pgTable("combo_streaks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  currentCombo: integer("current_combo").default(0),
  highestCombo: integer("highest_combo").default(0),
  lastScoreAt: timestamp("last_score_at"),
  multiplier: integer("multiplier").default(100),
});

// Seasonal Events
export const seasonalEvents = pgTable("seasonal_events", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  xpMultiplier: integer("xp_multiplier").default(100),
  apMultiplier: integer("ap_multiplier").default(100),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(true),
});

// User Settings - Preferences and configuration
export const userSettings = pgTable("user_settings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  soundEnabled: boolean("sound_enabled").default(true),
  musicEnabled: boolean("music_enabled").default(true),
  vibrationEnabled: boolean("vibration_enabled").default(true),
  notificationsEnabled: boolean("notifications_enabled").default(true),
  emailNotifications: boolean("email_notifications").default(true),
  challengeNotifications: boolean("challenge_notifications").default(true),
  profilePublic: boolean("profile_public").default(true),
  scoresPublic: boolean("scores_public").default(true),
  showOnLeaderboard: boolean("show_on_leaderboard").default(true),
  allowChallenges: boolean("allow_challenges").default(true),
  allowFollowers: boolean("allow_followers").default(true),
  glowIntensity: varchar("glow_intensity").default("medium"),
  theme: varchar("theme").default("dark"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(users, {
    fields: [userSettings.userId],
    references: [users.id],
  }),
}));

// Text Conversations - Premium feature for text message coaching
export const textConversations = pgTable("text_conversations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  contactName: varchar("contact_name"),
  conversationGoal: text("conversation_goal"),
  currentStatus: varchar("current_status").default("active"),
  successfulDate: boolean("successful_date").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Text Messages - Individual messages in a conversation
export const textMessages = pgTable("text_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => textConversations.id),
  sender: varchar("sender").notNull(),
  content: text("content").notNull(),
  screenshotUrl: text("screenshot_url"),
  sentimentScore: integer("sentiment_score"),
  sentimentAnalysis: jsonb("sentiment_analysis"),
  suggestedReply: text("suggested_reply"),
  replyReasoning: text("reply_reasoning"),
  conversationLadderStep: integer("conversation_ladder_step"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Date Evaluations - Premium feature for analyzing dates
export const dateEvaluations = pgTable("date_evaluations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  dateWith: varchar("date_with"),
  dateLocation: varchar("date_location"),
  dateType: varchar("date_type"),
  overallRating: integer("overall_rating"),
  successRating: integer("success_rating"),
  connectionRating: integer("connection_rating"),
  conversationRating: integer("conversation_rating"),
  chemistryRating: integer("chemistry_rating"),
  whatWentWell: text("what_went_well"),
  whatCouldImprove: text("what_could_improve"),
  redFlags: text("red_flags"),
  greenFlags: text("green_flags"),
  saphiraAnalysis: text("saphira_analysis"),
  saphiraAdvice: text("saphira_advice"),
  followUpSuggested: boolean("follow_up_suggested"),
  lessonsLearned: text("lessons_learned"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Date Evaluation Messages - Chat with Saphira about the date
export const dateEvalMessages = pgTable("date_eval_messages", {
  id: serial("id").primaryKey(),
  evaluationId: integer("evaluation_id").notNull().references(() => dateEvaluations.id),
  role: varchar("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Referrals - Track referral relationships
export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: varchar("referrer_id").notNull().references(() => users.id),
  referredId: varchar("referred_id").notNull().references(() => users.id),
  status: varchar("status").default("pending"),
  xpReward: integer("xp_reward").default(0),
  apReward: integer("ap_reward").default(0),
  claimedAt: timestamp("claimed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const referralsRelations = relations(referrals, ({ one }) => ({
  referrer: one(users, {
    fields: [referrals.referrerId],
    references: [users.id],
    relationName: "referrals_given",
  }),
  referred: one(users, {
    fields: [referrals.referredId],
    references: [users.id],
    relationName: "referrals_received",
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertReferralSchema = createInsertSchema(referrals).omit({ id: true, createdAt: true });
export const insertRizzScoreSchema = createInsertSchema(rizzScores).omit({ id: true, createdAt: true });
export const insertAchievementSchema = createInsertSchema(achievements).omit({ id: true });
export const insertFollowSchema = createInsertSchema(follows).omit({ id: true, createdAt: true });
export const insertChallengeSchema = createInsertSchema(challenges).omit({ id: true, createdAt: true });
export const insertClubSchema = createInsertSchema(clubs).omit({ id: true, createdAt: true });
export const insertClubMemberSchema = createInsertSchema(clubMembers).omit({ id: true, joinedAt: true });
export const insertActivitySchema = createInsertSchema(activities).omit({ id: true, createdAt: true });
export const insertReactionSchema = createInsertSchema(reactions).omit({ id: true, createdAt: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true });
export const insertMuseSchema = createInsertSchema(muses).omit({ id: true });
export const insertQuestSchema = createInsertSchema(quests).omit({ id: true });
export const insertPowerUpSchema = createInsertSchema(powerUps).omit({ id: true });
export const insertTitleSchema = createInsertSchema(titles).omit({ id: true });
export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTextConversationSchema = createInsertSchema(textConversations).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTextMessageSchema = createInsertSchema(textMessages).omit({ id: true, createdAt: true });
export const insertDateEvaluationSchema = createInsertSchema(dateEvaluations).omit({ id: true, createdAt: true });
export const insertDateEvalMessageSchema = createInsertSchema(dateEvalMessages).omit({ id: true, createdAt: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type RizzScore = typeof rizzScores.$inferSelect;
export type InsertRizzScore = z.infer<typeof insertRizzScoreSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type Follow = typeof follows.$inferSelect;
export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Club = typeof clubs.$inferSelect;
export type InsertClub = z.infer<typeof insertClubSchema>;
export type ClubMember = typeof clubMembers.$inferSelect;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Reaction = typeof reactions.$inferSelect;
export type InsertReaction = z.infer<typeof insertReactionSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Muse = typeof muses.$inferSelect;
export type Quest = typeof quests.$inferSelect;
export type UserQuest = typeof userQuests.$inferSelect;
export type PowerUp = typeof powerUps.$inferSelect;
export type UserPowerUp = typeof userPowerUps.$inferSelect;
export type Title = typeof titles.$inferSelect;
export type UserTitle = typeof userTitles.$inferSelect;
export type DailyReward = typeof dailyRewards.$inferSelect;
export type ComboStreak = typeof comboStreaks.$inferSelect;
export type SeasonalEvent = typeof seasonalEvents.$inferSelect;
export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type TextConversation = typeof textConversations.$inferSelect;
export type InsertTextConversation = z.infer<typeof insertTextConversationSchema>;
export type TextMessage = typeof textMessages.$inferSelect;
export type InsertTextMessage = z.infer<typeof insertTextMessageSchema>;
export type DateEvaluation = typeof dateEvaluations.$inferSelect;
export type InsertDateEvaluation = z.infer<typeof insertDateEvaluationSchema>;
export type DateEvalMessage = typeof dateEvalMessages.$inferSelect;
export type InsertDateEvalMessage = z.infer<typeof insertDateEvalMessageSchema>;
export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
