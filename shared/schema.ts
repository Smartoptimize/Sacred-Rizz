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
  twitterHandle: varchar("twitter_handle"),
  instagramHandle: varchar("instagram_handle"),
  tiktokHandle: varchar("tiktok_handle"),
  linkedinUrl: varchar("linkedin_url"),
  youtubeUrl: varchar("youtube_url"),
  personaNickname: varchar("persona_nickname"),
  profileComplete: boolean("profile_complete").default(false),
  equippedAvatarId: varchar("equipped_avatar_id"),
  unlockedAvatars: text("unlocked_avatars").array().default(sql`ARRAY['flame-heart', 'mystic-rose', 'starlight', 'ocean-wave', 'cosmic-swirl', 'sunset-glow', 'emerald-dream', 'velvet-night']`),
  dailyXpByCategory: jsonb("daily_xp_by_category").default({}),
  completedFoundationXp: jsonb("completed_foundation_xp").default([]),
  lastDailyXpReset: timestamp("last_daily_xp_reset"),
  onboardingCompleted: boolean("onboarding_completed").default(false),
  onboardingChallenge: text("onboarding_challenge"),
  onboardingGoal: text("onboarding_goal"),
  onboardingStatus: text("onboarding_status"),
  connectionStyle: text("connection_style"),
  journeyStage: varchar("journey_stage").default("onboarding"),
  mbtiType: varchar("mbti_type"),
  enneagramType: varchar("enneagram_type"),
  loveLanguageReceive: varchar("love_language_receive"),
  loveLanguageGive: varchar("love_language_give"),
  zodiacSign: varchar("zodiac_sign"),
  moonSign: varchar("moon_sign"),
  personalityCompleted: boolean("personality_completed").default(false),
  watchPrepCompleted: boolean("watch_prep_completed").default(false),
  watchTogetherCompleted: boolean("watch_together_completed").default(false),
  groupEventPrepCompleted: boolean("group_event_prep_completed").default(false),
  groupEventCompleted: boolean("group_event_completed").default(false),
  datePrepCompleted: boolean("date_prep_completed").default(false),
  realDateCompleted: boolean("real_date_completed").default(false),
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

// ==========================================
// SAPHIRA COACH CHAT (Premium Dating Coach)
// ==========================================

// Saphira Coach Sessions - Direct chat with Saphira as dating coach
export const saphiraCoachSessions = pgTable("saphira_coach_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").default("New Conversation"),
  // Attraction Ladder tracking (1-5)
  currentLadderRung: integer("current_ladder_rung").default(1),
  // Relationship Phase tracking (1-5)
  currentPhase: integer("current_phase").default(1),
  // Context about who they're dating
  partnerName: varchar("partner_name"),
  partnerContext: text("partner_context"),
  // Relationship dynamics
  relationshipType: varchar("relationship_type").default("dating"), // dating, committed, situationship, exploring
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Saphira Coach Messages - Individual messages in the chat
export const saphiraCoachMessages = pgTable("saphira_coach_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => saphiraCoachSessions.id),
  role: varchar("role").notNull(), // user, assistant
  content: text("content").notNull(),
  // Saphira's analysis metadata
  ladderRungAtMessage: integer("ladder_rung_at_message"),
  phaseAtMessage: integer("phase_at_message"),
  sentimentAnalysis: jsonb("sentiment_analysis"),
  coachingInsights: jsonb("coaching_insights"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const saphiraCoachSessionsRelations = relations(saphiraCoachSessions, ({ one, many }) => ({
  user: one(users, {
    fields: [saphiraCoachSessions.userId],
    references: [users.id],
  }),
  messages: many(saphiraCoachMessages),
}));

export const saphiraCoachMessagesRelations = relations(saphiraCoachMessages, ({ one }) => ({
  session: one(saphiraCoachSessions, {
    fields: [saphiraCoachMessages.sessionId],
    references: [saphiraCoachSessions.id],
  }),
}));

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

// ==========================================
// DATING COACH PORTAL TABLES
// ==========================================

// Coach Profiles - Professional dating coaches
export const coaches = pgTable("coaches", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  businessName: varchar("business_name"),
  tagline: text("tagline"),
  specialty: varchar("specialty"),
  yearsExperience: integer("years_experience").default(0),
  certifications: text("certifications"),
  websiteUrl: varchar("website_url"),
  linkedinUrl: varchar("linkedin_url"),
  instagramUrl: varchar("instagram_url"),
  tier: varchar("tier").default("solo"),
  maxClients: integer("max_clients").default(5),
  monthlyRate: integer("monthly_rate").default(0),
  brandColor: varchar("brand_color").default("#F04D98"),
  logoUrl: varchar("logo_url"),
  totalClients: integer("total_clients").default(0),
  activeClients: integer("active_clients").default(0),
  totalSessions: integer("total_sessions").default(0),
  avgClientProgress: integer("avg_client_progress").default(0),
  successRate: integer("success_rate").default(0),
  rating: integer("rating").default(0),
  reviewCount: integer("review_count").default(0),
  isVerified: boolean("is_verified").default(false),
  isActive: boolean("is_active").default(true),
  stripeAccountId: varchar("stripe_account_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const coachesRelations = relations(coaches, ({ one, many }) => ({
  user: one(users, {
    fields: [coaches.userId],
    references: [users.id],
  }),
  clients: many(coachClients),
  sessions: many(coachSessions),
  packages: many(coachPackages),
  playbooks: many(coachPlaybooks),
}));

// Coach-Client Relationships
export const coachClients = pgTable("coach_clients", {
  id: serial("id").primaryKey(),
  coachId: integer("coach_id").notNull().references(() => coaches.id),
  clientUserId: varchar("client_user_id").references(() => users.id),
  inviteEmail: varchar("invite_email"),
  inviteToken: varchar("invite_token"),
  status: varchar("status").default("invited"),
  stage: varchar("stage").default("prospect"),
  nickname: varchar("nickname"),
  goals: text("goals"),
  romanticArchetype: varchar("romantic_archetype"),
  attachmentStyle: varchar("attachment_style"),
  challengeAreas: text("challenge_areas"),
  strengths: text("strengths"),
  boundaries: text("boundaries"),
  idealPartnerProfile: text("ideal_partner_profile"),
  startingScore: integer("starting_score").default(0),
  currentScore: integer("current_score").default(0),
  scoreImprovement: integer("score_improvement").default(0),
  sessionsCompleted: integer("sessions_completed").default(0),
  assignmentsCompleted: integer("assignments_completed").default(0),
  xpEarned: integer("xp_earned").default(0),
  lastSessionAt: timestamp("last_session_at"),
  nextSessionAt: timestamp("next_session_at"),
  notes: text("notes"),
  packageId: integer("package_id").references(() => coachPackages.id),
  joinedAt: timestamp("joined_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const coachClientsRelations = relations(coachClients, ({ one, many }) => ({
  coach: one(coaches, {
    fields: [coachClients.coachId],
    references: [coaches.id],
  }),
  clientUser: one(users, {
    fields: [coachClients.clientUserId],
    references: [users.id],
  }),
  package: one(coachPackages, {
    fields: [coachClients.packageId],
    references: [coachPackages.id],
  }),
  sessions: many(coachSessions),
  milestones: many(clientMilestones),
  assignments: many(clientAssignments),
}));

// Coach Packages/Tiers
export const coachPackages = pgTable("coach_packages", {
  id: serial("id").primaryKey(),
  coachId: integer("coach_id").notNull().references(() => coaches.id),
  name: varchar("name").notNull(),
  description: text("description"),
  price: integer("price").default(0),
  duration: varchar("duration").default("monthly"),
  sessionsPerMonth: integer("sessions_per_month").default(4),
  saphiraMinutes: integer("saphira_minutes").default(60),
  includesTextMuse: boolean("includes_text_muse").default(false),
  includesDateEval: boolean("includes_date_eval").default(false),
  features: text("features"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const coachPackagesRelations = relations(coachPackages, ({ one, many }) => ({
  coach: one(coaches, {
    fields: [coachPackages.coachId],
    references: [coaches.id],
  }),
  clients: many(coachClients),
}));

// Coaching Sessions
export const coachSessions = pgTable("coach_sessions", {
  id: serial("id").primaryKey(),
  coachId: integer("coach_id").notNull().references(() => coaches.id),
  clientId: integer("client_id").notNull().references(() => coachClients.id),
  title: varchar("title"),
  description: text("description"),
  sessionType: varchar("session_type").default("voice"),
  status: varchar("status").default("scheduled"),
  scheduledAt: timestamp("scheduled_at"),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  duration: integer("duration").default(0),
  saphiraScenario: varchar("saphira_scenario"),
  saphiraPrompt: text("saphira_prompt"),
  rizzScoreId: integer("rizz_score_id").references(() => rizzScores.id),
  avgConfidence: integer("avg_confidence").default(0),
  avgWarmth: integer("avg_warmth").default(0),
  avgPlayfulness: integer("avg_playfulness").default(0),
  avgCourage: integer("avg_courage").default(0),
  avgPresence: integer("avg_presence").default(0),
  overallScore: integer("overall_score").default(0),
  transcript: text("transcript"),
  coachNotes: text("coach_notes"),
  actionItems: text("action_items"),
  nextSteps: text("next_steps"),
  clientFeedback: text("client_feedback"),
  clientRating: integer("client_rating"),
  meetingUrl: varchar("meeting_url"),
  recordingUrl: varchar("recording_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const coachSessionsRelations = relations(coachSessions, ({ one }) => ({
  coach: one(coaches, {
    fields: [coachSessions.coachId],
    references: [coaches.id],
  }),
  client: one(coachClients, {
    fields: [coachSessions.clientId],
    references: [coachClients.id],
  }),
  rizzScore: one(rizzScores, {
    fields: [coachSessions.rizzScoreId],
    references: [rizzScores.id],
  }),
}));

// Client Milestones - Goal tracking
export const clientMilestones = pgTable("client_milestones", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => coachClients.id),
  coachId: integer("coach_id").notNull().references(() => coaches.id),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category").default("confidence"),
  targetValue: integer("target_value").default(0),
  currentValue: integer("current_value").default(0),
  xpReward: integer("xp_reward").default(100),
  apReward: integer("ap_reward").default(25),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clientMilestonesRelations = relations(clientMilestones, ({ one }) => ({
  client: one(coachClients, {
    fields: [clientMilestones.clientId],
    references: [coachClients.id],
  }),
  coach: one(coaches, {
    fields: [clientMilestones.coachId],
    references: [coaches.id],
  }),
}));

// Client Assignments - Homework tasks
export const clientAssignments = pgTable("client_assignments", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => coachClients.id),
  coachId: integer("coach_id").notNull().references(() => coaches.id),
  title: varchar("title").notNull(),
  description: text("description"),
  instructions: text("instructions"),
  assignmentType: varchar("assignment_type").default("practice"),
  saphiraMission: varchar("saphira_mission"),
  targetScore: integer("target_score").default(0),
  achievedScore: integer("achieved_score").default(0),
  xpReward: integer("xp_reward").default(50),
  apReward: integer("ap_reward").default(10),
  status: varchar("status").default("pending"),
  clientNotes: text("client_notes"),
  coachFeedback: text("coach_feedback"),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clientAssignmentsRelations = relations(clientAssignments, ({ one }) => ({
  client: one(coachClients, {
    fields: [clientAssignments.clientId],
    references: [coachClients.id],
  }),
  coach: one(coaches, {
    fields: [clientAssignments.coachId],
    references: [coaches.id],
  }),
}));

// Coach Playbooks - AI prompt templates and scenarios
export const coachPlaybooks = pgTable("coach_playbooks", {
  id: serial("id").primaryKey(),
  coachId: integer("coach_id").notNull().references(() => coaches.id),
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category").default("general"),
  saphiraPrompt: text("saphira_prompt"),
  scenario: varchar("scenario"),
  difficulty: varchar("difficulty").default("beginner"),
  estimatedDuration: integer("estimated_duration").default(10),
  targetSkills: text("target_skills"),
  successCriteria: text("success_criteria"),
  isPublic: boolean("is_public").default(false),
  usageCount: integer("usage_count").default(0),
  avgScore: integer("avg_score").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const coachPlaybooksRelations = relations(coachPlaybooks, ({ one }) => ({
  coach: one(coaches, {
    fields: [coachPlaybooks.coachId],
    references: [coaches.id],
  }),
}));

// Coach Analytics Snapshots
export const coachAnalytics = pgTable("coach_analytics", {
  id: serial("id").primaryKey(),
  coachId: integer("coach_id").notNull().references(() => coaches.id),
  periodType: varchar("period_type").default("weekly"),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  activeClients: integer("active_clients").default(0),
  newClients: integer("new_clients").default(0),
  sessionsCompleted: integer("sessions_completed").default(0),
  totalSessionMinutes: integer("total_session_minutes").default(0),
  avgClientScore: integer("avg_client_score").default(0),
  avgScoreImprovement: integer("avg_score_improvement").default(0),
  milestonesCompleted: integer("milestones_completed").default(0),
  assignmentsCompleted: integer("assignments_completed").default(0),
  clientRetentionRate: integer("client_retention_rate").default(0),
  revenue: integer("revenue").default(0),
  topPerformingClient: integer("top_performing_client"),
  mostUsedPlaybook: integer("most_used_playbook"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const coachAnalyticsRelations = relations(coachAnalytics, ({ one }) => ({
  coach: one(coaches, {
    fields: [coachAnalytics.coachId],
    references: [coaches.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertReferralSchema = createInsertSchema(referrals).omit({ id: true, createdAt: true });
export const insertCoachSchema = createInsertSchema(coaches).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCoachClientSchema = createInsertSchema(coachClients).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCoachPackageSchema = createInsertSchema(coachPackages).omit({ id: true, createdAt: true });
export const insertCoachSessionSchema = createInsertSchema(coachSessions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertClientMilestoneSchema = createInsertSchema(clientMilestones).omit({ id: true, createdAt: true });
export const insertClientAssignmentSchema = createInsertSchema(clientAssignments).omit({ id: true, createdAt: true });
export const insertCoachPlaybookSchema = createInsertSchema(coachPlaybooks).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCoachAnalyticsSchema = createInsertSchema(coachAnalytics).omit({ id: true, createdAt: true });
export const insertRizzScoreSchema = createInsertSchema(rizzScores).omit({ id: true, createdAt: true });
export const insertAchievementSchema = createInsertSchema(achievements).omit({ id: true });
export const insertFollowSchema = createInsertSchema(follows).omit({ id: true, createdAt: true });
export const insertChallengeSchema = createInsertSchema(challenges).omit({ id: true, createdAt: true });
// ===== PERSONALITY & COMPATIBILITY SYSTEM =====

// User Birth Data - for astrological calculations
export const userBirthData = pgTable("user_birth_data", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  birthDate: timestamp("birth_date"),
  birthTime: varchar("birth_time"),
  birthCity: varchar("birth_city"),
  birthCountry: varchar("birth_country"),
  birthLat: varchar("birth_lat"),
  birthLng: varchar("birth_lng"),
  timezone: varchar("timezone"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Astrology Profile - computed from birth data
export const userAstroProfiles = pgTable("user_astro_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  sunSign: varchar("sun_sign"),
  moonSign: varchar("moon_sign"),
  risingSign: varchar("rising_sign"),
  venusSign: varchar("venus_sign"),
  marsSign: varchar("mars_sign"),
  mercurySign: varchar("mercury_sign"),
  jupiterSign: varchar("jupiter_sign"),
  saturnSign: varchar("saturn_sign"),
  dominantElement: varchar("dominant_element"),
  dominantModality: varchar("dominant_modality"),
  astroArchetype: varchar("astro_archetype"),
  loveCard: varchar("love_card"),
  loveCardSuit: varchar("love_card_suit"),
  loveCardMeaning: text("love_card_meaning"),
  fullChart: jsonb("full_chart"),
  aspects: jsonb("aspects"),
  houses: jsonb("houses"),
  lastCalculatedAt: timestamp("last_calculated_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User Human Design - computed from birth data
export const userHumanDesign = pgTable("user_human_design", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  type: varchar("type"),
  strategy: varchar("strategy"),
  authority: varchar("authority"),
  profile: varchar("profile"),
  definition: varchar("definition"),
  notSelfTheme: varchar("not_self_theme"),
  signature: varchar("signature"),
  incarnationCross: varchar("incarnation_cross"),
  channels: jsonb("channels"),
  gates: jsonb("gates"),
  centers: jsonb("centers"),
  lastCalculatedAt: timestamp("last_calculated_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User Personality Dimensions - MBTI, Enneagram, Love Languages
export const userPersonalityDimensions = pgTable("user_personality_dimensions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  framework: varchar("framework").notNull(),
  primaryType: varchar("primary_type"),
  secondaryType: varchar("secondary_type"),
  scores: jsonb("scores"),
  quizCompleted: boolean("quiz_completed").default(false),
  lastUpdatedAt: timestamp("last_updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Compatibility Scores - cached pairwise calculations (legacy simple scoring)
export const userCompatibilityScores = pgTable("user_compatibility_scores", {
  id: serial("id").primaryKey(),
  userAId: varchar("user_a_id").notNull().references(() => users.id),
  userBId: varchar("user_b_id").notNull().references(() => users.id),
  overallScore: integer("overall_score"),
  astroScore: integer("astro_score"),
  humanDesignScore: integer("human_design_score"),
  personalityScore: integer("personality_score"),
  breakdown: jsonb("breakdown"),
  lastCalculatedAt: timestamp("last_calculated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Compatibility Results - full three-engine synthesized output with JSONB explainability
export const compatibilityResults = pgTable("compatibility_results", {
  id: serial("id").primaryKey(),
  userAId: varchar("user_a_id").notNull().references(() => users.id),
  userBId: varchar("user_b_id").notNull().references(() => users.id),
  overallScore: integer("overall_score").notNull(),
  emotionalSafety: integer("emotional_safety").notNull(),
  attractionDesire: integer("attraction_desire").notNull(),
  communicationFlow: integer("communication_flow").notNull(),
  longTermStability: integer("long_term_stability").notNull(),
  growthPotential: integer("growth_potential").notNull(),
  confidenceScore: integer("confidence_score").notNull(),
  confidenceLevel: varchar("confidence_level").notNull(),
  tropicalResult: jsonb("tropical_result"),
  enneagramResult: jsonb("enneagram_result"),
  humanDesignResult: jsonb("human_design_result"),
  synthesizedOutput: jsonb("synthesized_output").notNull(),
  enginesUsed: text("engines_used").array().notNull(),
  enginesMissing: text("engines_missing").array(),
  weights: jsonb("weights").notNull(),
  flags: jsonb("flags"),
  lastCalculatedAt: timestamp("last_calculated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Enneagram Profiles - detailed Enneagram typing for compatibility engine
export const userEnneagramProfiles = pgTable("user_enneagram_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  coreType: integer("core_type").notNull(),
  wing: varchar("wing"),
  instinctStack: text("instinct_stack").array(),
  averageHealthLevel: integer("average_health_level"),
  typingMethod: varchar("typing_method").notNull().default("self_report"),
  certainty: integer("certainty").notNull().default(50),
  lastUpdatedAt: timestamp("last_updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Cosmic Events - cached local events from external APIs
export const cosmicEvents = pgTable("cosmic_events", {
  id: serial("id").primaryKey(),
  externalId: varchar("external_id").unique(),
  source: varchar("source").default("ticketmaster"),
  name: varchar("name").notNull(),
  description: text("description"),
  imageUrl: varchar("image_url"),
  venue: varchar("venue"),
  city: varchar("city"),
  state: varchar("state"),
  country: varchar("country"),
  latitude: varchar("latitude"),
  longitude: varchar("longitude"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  category: varchar("category"),
  subcategory: varchar("subcategory"),
  priceMin: integer("price_min"),
  priceMax: integer("price_max"),
  url: varchar("url"),
  vibeTags: text("vibe_tags").array(),
  rawData: jsonb("raw_data"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Event Preferences - privacy and visibility settings
export const userEventPreferences = pgTable("user_event_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  shareEventInterest: boolean("share_event_interest").default(false),
  showOnlyToCompatible: boolean("show_only_to_compatible").default(true),
  minCompatibilityScore: integer("min_compatibility_score").default(60),
  preferredRadius: integer("preferred_radius").default(50),
  preferredCity: varchar("preferred_city"),
  preferredCategories: text("preferred_categories").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Event RSVPs - user interest in events
export const userEventRsvps = pgTable("user_event_rsvps", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  eventId: integer("event_id").notNull().references(() => cosmicEvents.id),
  status: varchar("status").default("interested"),
  notifyMatches: boolean("notify_matches").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Event Attendee Matches - cached compatibility between attendees
export const eventAttendeeMatches = pgTable("event_attendee_matches", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => cosmicEvents.id),
  userAId: varchar("user_a_id").notNull().references(() => users.id),
  userBId: varchar("user_b_id").notNull().references(() => users.id),
  compatibilityScore: integer("compatibility_score"),
  astroMatch: varchar("astro_match"),
  matchReason: text("match_reason"),
  bothVisible: boolean("both_visible").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCosmicEventSchema = createInsertSchema(cosmicEvents).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserEventPreferencesSchema = createInsertSchema(userEventPreferences).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserEventRsvpSchema = createInsertSchema(userEventRsvps).omit({ id: true, createdAt: true });
export const insertEventAttendeeMatchSchema = createInsertSchema(eventAttendeeMatches).omit({ id: true, createdAt: true });

export const insertUserBirthDataSchema = createInsertSchema(userBirthData).omit({ id: true, createdAt: true, updatedAt: true });
export const insertUserAstroProfileSchema = createInsertSchema(userAstroProfiles).omit({ id: true, createdAt: true });
export const insertUserHumanDesignSchema = createInsertSchema(userHumanDesign).omit({ id: true, createdAt: true });
export const insertUserPersonalityDimensionSchema = createInsertSchema(userPersonalityDimensions).omit({ id: true, createdAt: true });
export const insertUserCompatibilityScoreSchema = createInsertSchema(userCompatibilityScores).omit({ id: true, createdAt: true });
export const insertCompatibilityResultSchema = createInsertSchema(compatibilityResults).omit({ id: true, createdAt: true });
export const insertUserEnneagramProfileSchema = createInsertSchema(userEnneagramProfiles).omit({ id: true, createdAt: true });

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
export const insertSaphiraCoachSessionSchema = createInsertSchema(saphiraCoachSessions).omit({ id: true, createdAt: true, lastActiveAt: true });
export const insertSaphiraCoachMessageSchema = createInsertSchema(saphiraCoachMessages).omit({ id: true, createdAt: true });

// ============================================
// COMMUNITY ENGAGEMENT SYSTEM
// ============================================

// Notifications - Social activity alerts
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // follow, reaction, comment, challenge, club_invite, mention, achievement, weekly_challenge
  title: varchar("title").notNull(),
  message: text("message"),
  actorId: varchar("actor_id").references(() => users.id), // who triggered the notification
  targetType: varchar("target_type"), // score, club, challenge, user, weekly_challenge
  targetId: integer("target_id"),
  isRead: boolean("is_read").default(false),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  actor: one(users, {
    fields: [notifications.actorId],
    references: [users.id],
  }),
}));

// Direct Message Threads
export const dmThreads = pgTable("dm_threads", {
  id: serial("id").primaryKey(),
  participant1Id: varchar("participant1_id").notNull().references(() => users.id),
  participant2Id: varchar("participant2_id").notNull().references(() => users.id),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  lastMessagePreview: text("last_message_preview"),
  unreadCount1: integer("unread_count_1").default(0), // unread for participant1
  unreadCount2: integer("unread_count_2").default(0), // unread for participant2
  createdAt: timestamp("created_at").defaultNow(),
});

export const dmThreadsRelations = relations(dmThreads, ({ one, many }) => ({
  participant1: one(users, {
    fields: [dmThreads.participant1Id],
    references: [users.id],
    relationName: "dmParticipant1",
  }),
  participant2: one(users, {
    fields: [dmThreads.participant2Id],
    references: [users.id],
    relationName: "dmParticipant2",
  }),
  messages: many(dmMessages),
}));

// Direct Messages
export const dmMessages = pgTable("dm_messages", {
  id: serial("id").primaryKey(),
  threadId: integer("thread_id").notNull().references(() => dmThreads.id),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dmMessagesRelations = relations(dmMessages, ({ one }) => ({
  thread: one(dmThreads, {
    fields: [dmMessages.threadId],
    references: [dmThreads.id],
  }),
  sender: one(users, {
    fields: [dmMessages.senderId],
    references: [users.id],
  }),
}));

// Club Chat Messages
export const clubMessages = pgTable("club_messages", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").notNull().references(() => clubs.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  replyToId: integer("reply_to_id"),
  isPinned: boolean("is_pinned").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clubMessagesRelations = relations(clubMessages, ({ one }) => ({
  club: one(clubs, {
    fields: [clubMessages.clubId],
    references: [clubs.id],
  }),
  user: one(users, {
    fields: [clubMessages.userId],
    references: [users.id],
  }),
}));

// Club Events
export const clubEvents = pgTable("club_events", {
  id: serial("id").primaryKey(),
  clubId: integer("club_id").notNull().references(() => clubs.id),
  creatorId: varchar("creator_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description"),
  eventType: varchar("event_type").default("general"), // practice_session, challenge_night, social, workshop
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  maxParticipants: integer("max_participants"),
  participantCount: integer("participant_count").default(0),
  xpReward: integer("xp_reward").default(50),
  status: varchar("status").default("upcoming"), // upcoming, active, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const clubEventsRelations = relations(clubEvents, ({ one, many }) => ({
  club: one(clubs, {
    fields: [clubEvents.clubId],
    references: [clubs.id],
  }),
  creator: one(users, {
    fields: [clubEvents.creatorId],
    references: [users.id],
  }),
  participants: many(clubEventParticipants),
}));

// Club Event Participants
export const clubEventParticipants = pgTable("club_event_participants", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => clubEvents.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  status: varchar("status").default("registered"), // registered, attended, no_show
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const clubEventParticipantsRelations = relations(clubEventParticipants, ({ one }) => ({
  event: one(clubEvents, {
    fields: [clubEventParticipants.eventId],
    references: [clubEvents.id],
  }),
  user: one(users, {
    fields: [clubEventParticipants.userId],
    references: [users.id],
  }),
}));

// Weekly Community Challenges
export const weeklyChallenges = pgTable("weekly_challenges", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  challengeType: varchar("challenge_type").notNull(), // highest_score, most_sessions, best_streak, most_reactions, most_follows
  targetValue: integer("target_value").default(0),
  xpReward: integer("xp_reward").default(500),
  apReward: integer("ap_reward").default(100),
  badgeReward: varchar("badge_reward"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: varchar("status").default("active"), // upcoming, active, completed
  createdAt: timestamp("created_at").defaultNow(),
});

// Weekly Challenge Participants
export const weeklyChallengeParticipants = pgTable("weekly_challenge_participants", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").notNull().references(() => weeklyChallenges.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  progress: integer("progress").default(0),
  rank: integer("rank"),
  rewardClaimed: boolean("reward_claimed").default(false),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const weeklyChallengeParticipantsRelations = relations(weeklyChallengeParticipants, ({ one }) => ({
  challenge: one(weeklyChallenges, {
    fields: [weeklyChallengeParticipants.challengeId],
    references: [weeklyChallenges.id],
  }),
  user: one(users, {
    fields: [weeklyChallengeParticipants.userId],
    references: [users.id],
  }),
}));

// Rizz Moments - Shareable highlight cards
export const rizzMoments = pgTable("rizz_moments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  scoreId: integer("score_id").references(() => rizzScores.id),
  title: varchar("title"),
  caption: text("caption"), // AI-generated caption
  momentType: varchar("moment_type").default("high_score"), // high_score, streak_milestone, level_up, achievement, perfect_session
  score: integer("score"),
  imageUrl: varchar("image_url"), // Generated card image
  shareCount: integer("share_count").default(0),
  viewCount: integer("view_count").default(0),
  isPublic: boolean("is_public").default(true),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rizzMomentsRelations = relations(rizzMoments, ({ one }) => ({
  user: one(users, {
    fields: [rizzMoments.userId],
    references: [users.id],
  }),
  rizzScore: one(rizzScores, {
    fields: [rizzMoments.scoreId],
    references: [rizzScores.id],
  }),
}));

// User Following Suggestions - Cached recommendations
export const followSuggestions = pgTable("follow_suggestions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  suggestedUserId: varchar("suggested_user_id").notNull().references(() => users.id),
  reason: varchar("reason"), // similar_level, same_club, cosmic_match, trending
  score: integer("score").default(0), // recommendation strength
  dismissed: boolean("dismissed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const followSuggestionsRelations = relations(followSuggestions, ({ one }) => ({
  user: one(users, {
    fields: [followSuggestions.userId],
    references: [users.id],
  }),
  suggestedUser: one(users, {
    fields: [followSuggestions.suggestedUserId],
    references: [users.id],
  }),
}));

// ============================================
// RIZZ BATTLES ARENA - Real-time 1v1 Duels
// ============================================

// Rizz Duels - 1v1 battle sessions
export const rizzDuels = pgTable("rizz_duels", {
  id: serial("id").primaryKey(),
  player1Id: varchar("player1_id").notNull().references(() => users.id),
  player2Id: varchar("player2_id").references(() => users.id),
  status: varchar("status").default("waiting"), // waiting, matched, countdown, active, voting, completed, cancelled
  matchType: varchar("match_type").default("ranked"), // ranked, casual, tournament
  stakes: integer("stakes").default(50), // AP stakes
  player1Score: integer("player1_score").default(0),
  player2Score: integer("player2_score").default(0),
  player1Ready: boolean("player1_ready").default(false),
  player2Ready: boolean("player2_ready").default(false),
  currentRound: integer("current_round").default(0),
  totalRounds: integer("total_rounds").default(3),
  winnerId: varchar("winner_id").references(() => users.id),
  spectatorCount: integer("spectator_count").default(0),
  votesPlayer1: integer("votes_player1").default(0),
  votesPlayer2: integer("votes_player2").default(0),
  xpReward: integer("xp_reward").default(200),
  apReward: integer("ap_reward").default(50),
  matchStartedAt: timestamp("match_started_at"),
  matchEndedAt: timestamp("match_ended_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rizzDuelsRelations = relations(rizzDuels, ({ one, many }) => ({
  player1: one(users, { fields: [rizzDuels.player1Id], references: [users.id], relationName: "duelPlayer1" }),
  player2: one(users, { fields: [rizzDuels.player2Id], references: [users.id], relationName: "duelPlayer2" }),
  winner: one(users, { fields: [rizzDuels.winnerId], references: [users.id], relationName: "duelWinner" }),
  rounds: many(duelRounds),
  spectators: many(duelSpectators),
  votes: many(duelVotes),
}));

// Duel Rounds - Individual rounds within a duel
export const duelRounds = pgTable("duel_rounds", {
  id: serial("id").primaryKey(),
  duelId: integer("duel_id").notNull().references(() => rizzDuels.id),
  roundNumber: integer("round_number").notNull(),
  prompt: text("prompt"), // AI-generated scenario/prompt
  player1Response: text("player1_response"),
  player2Response: text("player2_response"),
  player1Score: integer("player1_score").default(0),
  player2Score: integer("player2_score").default(0),
  winnerId: varchar("winner_id").references(() => users.id),
  status: varchar("status").default("pending"), // pending, active, completed
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const duelRoundsRelations = relations(duelRounds, ({ one }) => ({
  duel: one(rizzDuels, { fields: [duelRounds.duelId], references: [rizzDuels.id] }),
  winner: one(users, { fields: [duelRounds.winnerId], references: [users.id] }),
}));

// Duel Spectators - Users watching a duel
export const duelSpectators = pgTable("duel_spectators", {
  id: serial("id").primaryKey(),
  duelId: integer("duel_id").notNull().references(() => rizzDuels.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const duelSpectatorsRelations = relations(duelSpectators, ({ one }) => ({
  duel: one(rizzDuels, { fields: [duelSpectators.duelId], references: [rizzDuels.id] }),
  user: one(users, { fields: [duelSpectators.userId], references: [users.id] }),
}));

// Duel Votes - Spectator votes for players
export const duelVotes = pgTable("duel_votes", {
  id: serial("id").primaryKey(),
  duelId: integer("duel_id").notNull().references(() => rizzDuels.id),
  voterId: varchar("voter_id").notNull().references(() => users.id),
  votedForId: varchar("voted_for_id").notNull().references(() => users.id),
  roundNumber: integer("round_number"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const duelVotesRelations = relations(duelVotes, ({ one }) => ({
  duel: one(rizzDuels, { fields: [duelVotes.duelId], references: [rizzDuels.id] }),
  voter: one(users, { fields: [duelVotes.voterId], references: [users.id] }),
  votedFor: one(users, { fields: [duelVotes.votedForId], references: [users.id] }),
}));

// ============================================
// POWER-UPS INVENTORY & AURAS
// ============================================

// User Power-up Inventory - Owned/purchased power-ups
export const userInventory = pgTable("user_inventory", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  itemType: varchar("item_type").notNull(), // power_up, aura, badge, avatar_frame
  itemCode: varchar("item_code").notNull(),
  quantity: integer("quantity").default(1),
  isEquipped: boolean("is_equipped").default(false),
  purchasedAt: timestamp("purchased_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
});

export const userInventoryRelations = relations(userInventory, ({ one }) => ({
  user: one(users, { fields: [userInventory.userId], references: [users.id] }),
}));

// Auras - Visual effects for profiles
export const auras = pgTable("auras", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  cssEffect: text("css_effect"), // CSS class or animation
  rarity: varchar("rarity").default("common"), // common, rare, epic, legendary, mythic
  apCost: integer("ap_cost").default(500),
  levelRequired: integer("level_required").default(1),
  unlockCondition: varchar("unlock_condition"), // achievement, level, purchase, event
  isLimited: boolean("is_limited").default(false),
  icon: varchar("icon").default("✨"),
});

// Active Auras on Users
export const userAuras = pgTable("user_auras", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  auraId: integer("aura_id").notNull().references(() => auras.id),
  isEquipped: boolean("is_equipped").default(false),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

export const userAurasRelations = relations(userAuras, ({ one }) => ({
  user: one(users, { fields: [userAuras.userId], references: [users.id] }),
  aura: one(auras, { fields: [userAuras.auraId], references: [auras.id] }),
}));

// ============================================
// MENTORSHIP SYSTEM
// ============================================

// Mentor Profiles - Users who can mentor others
export const mentorProfiles = pgTable("mentor_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  specialty: varchar("specialty"), // confidence, warmth, playfulness, courage, presence
  bio: text("bio"),
  yearsExperience: integer("years_experience").default(0),
  maxMentees: integer("max_mentees").default(3),
  isAcceptingMentees: boolean("is_accepting_mentees").default(true),
  totalMentees: integer("total_mentees").default(0),
  avgMenteeImprovement: integer("avg_mentee_improvement").default(0),
  rating: integer("rating").default(0), // Out of 500 (5 stars)
  reviewCount: integer("review_count").default(0),
  sessionRate: integer("session_rate").default(0), // AP per session
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mentorProfilesRelations = relations(mentorProfiles, ({ one, many }) => ({
  user: one(users, { fields: [mentorProfiles.userId], references: [users.id] }),
  mentorships: many(mentorships),
}));

// Mentorship Relationships
export const mentorships = pgTable("mentorships", {
  id: serial("id").primaryKey(),
  mentorId: integer("mentor_id").notNull().references(() => mentorProfiles.id),
  menteeId: varchar("mentee_id").notNull().references(() => users.id),
  status: varchar("status").default("pending"), // pending, active, paused, completed, cancelled
  goals: text("goals"),
  focusAreas: text("focus_areas").array(),
  startScore: integer("start_score").default(0),
  currentScore: integer("current_score").default(0),
  sessionsCompleted: integer("sessions_completed").default(0),
  nextSessionAt: timestamp("next_session_at"),
  menteeNotes: text("mentee_notes"),
  mentorNotes: text("mentor_notes"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mentorshipsRelations = relations(mentorships, ({ one, many }) => ({
  mentor: one(mentorProfiles, { fields: [mentorships.mentorId], references: [mentorProfiles.id] }),
  mentee: one(users, { fields: [mentorships.menteeId], references: [users.id] }),
  sessions: many(mentorSessions),
  reviews: many(mentorReviews),
}));

// Mentor Sessions
export const mentorSessions = pgTable("mentor_sessions", {
  id: serial("id").primaryKey(),
  mentorshipId: integer("mentorship_id").notNull().references(() => mentorships.id),
  sessionType: varchar("session_type").default("practice"), // practice, review, coaching, challenge
  topic: varchar("topic"),
  notes: text("notes"),
  feedback: text("feedback"),
  scoreId: integer("score_id").references(() => rizzScores.id),
  scoreBefore: integer("score_before"),
  scoreAfter: integer("score_after"),
  xpEarned: integer("xp_earned").default(0),
  apEarned: integer("ap_earned").default(0),
  scheduledAt: timestamp("scheduled_at"),
  completedAt: timestamp("completed_at"),
  status: varchar("status").default("scheduled"), // scheduled, active, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const mentorSessionsRelations = relations(mentorSessions, ({ one }) => ({
  mentorship: one(mentorships, { fields: [mentorSessions.mentorshipId], references: [mentorships.id] }),
  rizzScore: one(rizzScores, { fields: [mentorSessions.scoreId], references: [rizzScores.id] }),
}));

// Mentor Reviews
export const mentorReviews = pgTable("mentor_reviews", {
  id: serial("id").primaryKey(),
  mentorshipId: integer("mentorship_id").notNull().references(() => mentorships.id),
  rating: integer("rating").notNull(), // 1-5 stars (stored as 100-500)
  review: text("review"),
  wouldRecommend: boolean("would_recommend").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const mentorReviewsRelations = relations(mentorReviews, ({ one }) => ({
  mentorship: one(mentorships, { fields: [mentorReviews.mentorshipId], references: [mentorships.id] }),
}));

// ========================================================
// LIVE SPEED DATING SYSTEM
// ========================================================

// Speed Date Preferences - User's dating preferences
export const speedDatePreferences = pgTable("speed_date_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  minAge: integer("min_age").default(18),
  maxAge: integer("max_age").default(99),
  genderPreference: varchar("gender_preference").default("any"), // any, male, female, non-binary
  locationRadius: integer("location_radius").default(100), // miles
  levelRange: integer("level_range").default(10), // match within +/- levels
  preferPracticeFirst: boolean("prefer_practice_first").default(true),
  availableNow: boolean("available_now").default(false),
  availableSchedule: jsonb("available_schedule"), // { days: [], times: [] }
  interests: text("interests").array(),
  dealbreakers: text("dealbreakers").array(),
  lookingFor: varchar("looking_for").default("connection"), // connection, practice, fun, relationship
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const speedDatePreferencesRelations = relations(speedDatePreferences, ({ one }) => ({
  user: one(users, { fields: [speedDatePreferences.userId], references: [users.id] }),
}));

// Speed Date Sessions - Live dating sessions
export const speedDateSessions = pgTable("speed_date_sessions", {
  id: serial("id").primaryKey(),
  sessionCode: varchar("session_code").unique().notNull(),
  status: varchar("status").default("waiting"), // waiting, matched, warmup, live, feedback, completed, cancelled
  sessionType: varchar("session_type").default("live"), // live, practice (with AI), event
  eventId: integer("event_id"), // For event-based speed dates
  
  // Participants
  user1Id: varchar("user1_id").notNull().references(() => users.id),
  user2Id: varchar("user2_id").references(() => users.id), // null for practice mode
  
  // Session settings
  duration: integer("duration").default(300), // seconds (5 minutes default)
  extendedDuration: integer("extended_duration").default(0), // bonus time from power-ups
  roundNumber: integer("round_number").default(1),
  promptsUsed: text("prompts_used").array(),
  currentPrompt: text("current_prompt"),
  
  // Scores and ratings
  user1Score: integer("user1_score"),
  user2Score: integer("user2_score"),
  compatibilityScore: integer("compatibility_score"),
  
  // Connection status
  user1Hearted: boolean("user1_hearted").default(false),
  user2Hearted: boolean("user2_hearted").default(false),
  mutualMatch: boolean("mutual_match").default(false),
  
  // AI coaching data
  coachingTipsGiven: integer("coaching_tips_given").default(0),
  user1CoachingNotes: jsonb("user1_coaching_notes"),
  user2CoachingNotes: jsonb("user2_coaching_notes"),
  
  // Voice/video data
  transcriptUrl: text("transcript_url"),
  recordingUrl: text("recording_url"),
  voiceMetrics: jsonb("voice_metrics"),
  
  // Rewards
  xpEarned: integer("xp_earned").default(0),
  apEarned: integer("ap_earned").default(0),
  
  // Timestamps
  matchedAt: timestamp("matched_at"),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const speedDateSessionsRelations = relations(speedDateSessions, ({ one, many }) => ({
  user1: one(users, { fields: [speedDateSessions.user1Id], references: [users.id], relationName: "speedDateUser1" }),
  user2: one(users, { fields: [speedDateSessions.user2Id], references: [users.id], relationName: "speedDateUser2" }),
  feedback: many(speedDateFeedback),
  spectators: many(speedDateSpectators),
}));

// Speed Date Feedback - Post-date ratings
export const speedDateFeedback = pgTable("speed_date_feedback", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => speedDateSessions.id),
  fromUserId: varchar("from_user_id").notNull().references(() => users.id),
  toUserId: varchar("to_user_id").references(() => users.id), // null for practice mode
  
  // Ratings (1-100)
  overallRating: integer("overall_rating"),
  confidenceRating: integer("confidence_rating"),
  warmthRating: integer("warmth_rating"),
  humorRating: integer("humor_rating"),
  listeningRating: integer("listening_rating"),
  chemistryRating: integer("chemistry_rating"),
  
  // Connection intent
  wouldDateAgain: boolean("would_date_again").default(false),
  hearted: boolean("hearted").default(false), // Express interest in connecting
  
  // Qualitative feedback
  bestMoment: text("best_moment"),
  improvementSuggestion: text("improvement_suggestion"),
  privateNotes: text("private_notes"),
  publicComment: text("public_comment"),
  
  // AI-generated insights
  aiInsights: jsonb("ai_insights"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const speedDateFeedbackRelations = relations(speedDateFeedback, ({ one }) => ({
  session: one(speedDateSessions, { fields: [speedDateFeedback.sessionId], references: [speedDateSessions.id] }),
  fromUser: one(users, { fields: [speedDateFeedback.fromUserId], references: [users.id], relationName: "feedbackGiver" }),
  toUser: one(users, { fields: [speedDateFeedback.toUserId], references: [users.id], relationName: "feedbackReceiver" }),
}));

// Speed Date Connections - Mutual matches
export const speedDateConnections = pgTable("speed_date_connections", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").references(() => speedDateSessions.id),
  user1Id: varchar("user1_id").notNull().references(() => users.id),
  user2Id: varchar("user2_id").notNull().references(() => users.id),
  
  status: varchar("status").default("connected"), // connected, chatting, dating, ended
  connectionStrength: integer("connection_strength").default(50), // 0-100
  totalDates: integer("total_dates").default(1),
  lastDateAt: timestamp("last_date_at"),
  
  // Communication unlocks
  chatUnlocked: boolean("chat_unlocked").default(true),
  videoUnlocked: boolean("video_unlocked").default(false),
  contactShared: boolean("contact_shared").default(false),
  
  // Success story
  isSuccessStory: boolean("is_success_story").default(false),
  successStoryText: text("success_story_text"),
  successStoryApproved: boolean("success_story_approved").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const speedDateConnectionsRelations = relations(speedDateConnections, ({ one }) => ({
  session: one(speedDateSessions, { fields: [speedDateConnections.sessionId], references: [speedDateSessions.id] }),
  user1: one(users, { fields: [speedDateConnections.user1Id], references: [users.id], relationName: "connectionUser1" }),
  user2: one(users, { fields: [speedDateConnections.user2Id], references: [users.id], relationName: "connectionUser2" }),
}));

// Speed Date Prompts - Conversation starters
export const speedDatePrompts = pgTable("speed_date_prompts", {
  id: serial("id").primaryKey(),
  category: varchar("category").default("icebreaker"), // icebreaker, deep, playful, challenge, spicy
  prompt: text("prompt").notNull(),
  followUp: text("follow_up"),
  difficulty: varchar("difficulty").default("easy"), // easy, medium, bold
  isPremium: boolean("is_premium").default(false),
  usageCount: integer("usage_count").default(0),
  successRate: integer("success_rate").default(50), // how often leads to mutual match
  createdAt: timestamp("created_at").defaultNow(),
});

// Speed Date Events - In-person and virtual events
export const speedDateEvents = pgTable("speed_date_events", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description"),
  eventType: varchar("event_type").default("virtual"), // virtual, in-person, hybrid
  theme: varchar("theme"), // cosmic_night, singles_mixer, bold_connections
  
  // Location (for in-person)
  venueName: varchar("venue_name"),
  venueAddress: text("venue_address"),
  city: varchar("city"),
  country: varchar("country"),
  latitude: varchar("latitude"),
  longitude: varchar("longitude"),
  
  // Timing
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  timezone: varchar("timezone").default("UTC"),
  
  // Capacity
  maxParticipants: integer("max_participants").default(50),
  currentParticipants: integer("current_participants").default(0),
  minParticipants: integer("min_participants").default(6),
  
  // Pricing
  isFree: boolean("is_free").default(true),
  ticketPriceAp: integer("ticket_price_ap").default(0),
  ticketPriceUsd: integer("ticket_price_usd").default(0), // cents
  
  // Settings
  roundDuration: integer("round_duration").default(300), // 5 min per date
  totalRounds: integer("total_rounds").default(6),
  matchingAlgorithm: varchar("matching_algorithm").default("compatibility"), // compatibility, random, level-based
  
  // Status
  status: varchar("status").default("upcoming"), // upcoming, open, in_progress, completed, cancelled
  hostId: varchar("host_id").references(() => users.id),
  
  // Assets
  coverImageUrl: text("cover_image_url"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const speedDateEventsRelations = relations(speedDateEvents, ({ one, many }) => ({
  host: one(users, { fields: [speedDateEvents.hostId], references: [users.id] }),
  registrations: many(speedDateEventRegistrations),
  matches: many(speedDateEventMatches),
}));

// Speed Date Event Registrations
export const speedDateEventRegistrations = pgTable("speed_date_event_registrations", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => speedDateEvents.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  status: varchar("status").default("registered"), // registered, confirmed, checked_in, no_show, cancelled
  ticketType: varchar("ticket_type").default("standard"), // standard, vip, early_bird
  paidAmount: integer("paid_amount").default(0),
  checkInCode: varchar("check_in_code"),
  checkedInAt: timestamp("checked_in_at"),
  registeredAt: timestamp("registered_at").defaultNow(),
});

export const speedDateEventRegistrationsRelations = relations(speedDateEventRegistrations, ({ one }) => ({
  event: one(speedDateEvents, { fields: [speedDateEventRegistrations.eventId], references: [speedDateEvents.id] }),
  user: one(users, { fields: [speedDateEventRegistrations.userId], references: [users.id] }),
}));

// Speed Date Event Matches - Pairs during events
export const speedDateEventMatches = pgTable("speed_date_event_matches", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => speedDateEvents.id),
  sessionId: integer("session_id").references(() => speedDateSessions.id),
  user1Id: varchar("user1_id").notNull().references(() => users.id),
  user2Id: varchar("user2_id").notNull().references(() => users.id),
  roundNumber: integer("round_number").notNull(),
  tableNumber: integer("table_number"), // For in-person events
  status: varchar("status").default("scheduled"), // scheduled, in_progress, completed
  createdAt: timestamp("created_at").defaultNow(),
});

export const speedDateEventMatchesRelations = relations(speedDateEventMatches, ({ one }) => ({
  event: one(speedDateEvents, { fields: [speedDateEventMatches.eventId], references: [speedDateEvents.id] }),
  session: one(speedDateSessions, { fields: [speedDateEventMatches.sessionId], references: [speedDateSessions.id] }),
  user1: one(users, { fields: [speedDateEventMatches.user1Id], references: [users.id] }),
  user2: one(users, { fields: [speedDateEventMatches.user2Id], references: [users.id] }),
}));

// Speed Date Spectators - Users watching dates
export const speedDateSpectators = pgTable("speed_date_spectators", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => speedDateSessions.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
  tipsSent: integer("tips_sent").default(0),
});

export const speedDateSpectatorsRelations = relations(speedDateSpectators, ({ one }) => ({
  session: one(speedDateSessions, { fields: [speedDateSpectators.sessionId], references: [speedDateSessions.id] }),
  user: one(users, { fields: [speedDateSpectators.userId], references: [users.id] }),
}));

// Speed Date Boosts - Power-ups for dating
export const speedDateBoosts = pgTable("speed_date_boosts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  boostType: varchar("boost_type").notNull(), // priority_match, extend_time, premium_prompts, spotlight, super_heart
  quantity: integer("quantity").default(1),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const speedDateBoostsRelations = relations(speedDateBoosts, ({ one }) => ({
  user: one(users, { fields: [speedDateBoosts.userId], references: [users.id] }),
}));

// Speed Date Stats - User dating statistics
export const speedDateStats = pgTable("speed_date_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  totalDates: integer("total_dates").default(0),
  totalConnections: integer("total_connections").default(0),
  totalHeartsSent: integer("total_hearts_sent").default(0),
  totalHeartsReceived: integer("total_hearts_received").default(0),
  mutualMatchRate: integer("mutual_match_rate").default(0), // percentage
  avgRatingReceived: integer("avg_rating_received").default(0),
  avgRatingGiven: integer("avg_rating_given").default(0),
  longestConnection: integer("longest_connection").default(0), // days
  practiceSessionsCompleted: integer("practice_sessions_completed").default(0),
  eventsAttended: integer("events_attended").default(0),
  currentStreak: integer("current_streak").default(0), // consecutive days with dates
  bestStreak: integer("best_streak").default(0),
  lastDateAt: timestamp("last_date_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const speedDateStatsRelations = relations(speedDateStats, ({ one }) => ({
  user: one(users, { fields: [speedDateStats.userId], references: [users.id] }),
}));

// ==========================================
// COSMIC & DIVINATION SYSTEM TABLES
// ==========================================

// Tarot Readings - Card readings with history
export const tarotReadings = pgTable("tarot_readings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  spreadType: varchar("spread_type").notNull(), // single, three_card, celtic_cross, love, yes_no
  question: text("question"),
  cards: jsonb("cards").notNull(), // Array of card objects with position, name, reversed, meaning
  interpretation: text("interpretation"), // AI-generated interpretation
  sentiment: varchar("sentiment"), // positive, neutral, negative, mixed
  energyTheme: varchar("energy_theme"), // love, career, spiritual, health, etc
  xpEarned: integer("xp_earned").default(0),
  apEarned: integer("ap_earned").default(0),
  isSaved: boolean("is_saved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tarotReadingsRelations = relations(tarotReadings, ({ one }) => ({
  user: one(users, { fields: [tarotReadings.userId], references: [users.id] }),
}));

// Daily Card of the Day
export const dailyCards = pgTable("daily_cards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  cardName: varchar("card_name").notNull(),
  cardImage: varchar("card_image"),
  isReversed: boolean("is_reversed").default(false),
  meaning: text("meaning"),
  loveFocus: text("love_focus"),
  affirmation: text("affirmation"),
  luckyNumber: integer("lucky_number"),
  luckyColor: varchar("lucky_color"),
  xpEarned: integer("xp_earned").default(10),
  drawnAt: timestamp("drawn_at").defaultNow(),
});

export const dailyCardsRelations = relations(dailyCards, ({ one }) => ({
  user: one(users, { fields: [dailyCards.userId], references: [users.id] }),
}));

// Palm Reading Reports
export const palmReadings = pgTable("palm_readings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  imageUrl: text("image_url"),
  handType: varchar("hand_type"), // left, right
  palmShape: varchar("palm_shape"), // earth, air, water, fire
  heartLine: jsonb("heart_line"), // { length, curvature, branches, interpretation }
  headLine: jsonb("head_line"),
  lifeLine: jsonb("life_line"),
  fateLine: jsonb("fate_line"),
  sunLine: jsonb("sun_line"),
  marriageLine: jsonb("marriage_line"),
  overallInterpretation: text("overall_interpretation"),
  loveInsights: text("love_insights"),
  compatibilityNotes: text("compatibility_notes"),
  xpEarned: integer("xp_earned").default(50),
  createdAt: timestamp("created_at").defaultNow(),
});

export const palmReadingsRelations = relations(palmReadings, ({ one }) => ({
  user: one(users, { fields: [palmReadings.userId], references: [users.id] }),
}));

// I Ching Readings
export const iChingReadings = pgTable("i_ching_readings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  question: text("question"),
  hexagramNumber: integer("hexagram_number").notNull(), // 1-64
  hexagramName: varchar("hexagram_name").notNull(),
  hexagramChinese: varchar("hexagram_chinese"),
  trigrams: jsonb("trigrams"), // { upper: {}, lower: {} }
  changingLines: integer("changing_lines").array(),
  futureHexagram: integer("future_hexagram"),
  judgment: text("judgment"),
  image: text("image"),
  interpretation: text("interpretation"),
  loveAdvice: text("love_advice"),
  actionSteps: text("action_steps"),
  xpEarned: integer("xp_earned").default(30),
  createdAt: timestamp("created_at").defaultNow(),
});

export const iChingReadingsRelations = relations(iChingReadings, ({ one }) => ({
  user: one(users, { fields: [iChingReadings.userId], references: [users.id] }),
}));

// Love Cards System
export const loveCardReadings = pgTable("love_card_readings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  readingType: varchar("reading_type").notNull(), // single, compatibility, future_love, current_relationship
  targetUserId: varchar("target_user_id").references(() => users.id),
  cards: jsonb("cards").notNull(), // Array of love-themed cards
  loveEnergy: integer("love_energy").default(50), // 0-100 scale
  romanticOutlook: varchar("romantic_outlook"), // promising, challenging, transformative, stable
  keyTheme: varchar("key_theme"),
  interpretation: text("interpretation"),
  actionAdvice: text("action_advice"),
  xpEarned: integer("xp_earned").default(25),
  createdAt: timestamp("created_at").defaultNow(),
});

export const loveCardReadingsRelations = relations(loveCardReadings, ({ one }) => ({
  user: one(users, { fields: [loveCardReadings.userId], references: [users.id] }),
  targetUser: one(users, { fields: [loveCardReadings.targetUserId], references: [users.id] }),
}));

// Astrocartography Reports
export const astrocartographyReports = pgTable("astrocartography_reports", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  powerLocations: jsonb("power_locations"), // Array of { city, country, lat, lng, planetaryLine, energy, description }
  loveLines: jsonb("love_lines"), // Venus/Moon lines for romance
  careerLines: jsonb("career_lines"), // Sun/Jupiter/Saturn lines
  challengeLines: jsonb("challenge_lines"), // Mars/Pluto lines
  currentLocationAnalysis: text("current_location_analysis"),
  recommendedLocations: jsonb("recommended_locations"), // For love/dating
  travelAdvice: text("travel_advice"),
  relocationInsights: text("relocation_insights"),
  xpEarned: integer("xp_earned").default(75),
  generatedAt: timestamp("generated_at").defaultNow(),
});

export const astrocartographyReportsRelations = relations(astrocartographyReports, ({ one }) => ({
  user: one(users, { fields: [astrocartographyReports.userId], references: [users.id] }),
}));

// Multi-Tradition Horoscopes
export const alternateHoroscopes = pgTable("alternate_horoscopes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  tradition: varchar("tradition").notNull(), // western, indian_lunar, indian_solar, mayan, chinese, druid
  sign: varchar("sign").notNull(), // The sign in that tradition
  signSymbol: varchar("sign_symbol"),
  element: varchar("element"),
  rulingPlanet: varchar("ruling_planet"),
  compatibleSigns: text("compatible_signs").array(),
  characteristics: text("characteristics"),
  loveStyle: text("love_style"),
  strengths: text("strengths"),
  challenges: text("challenges"),
  luckyNumbers: integer("lucky_numbers").array(),
  luckyColors: text("lucky_colors").array(),
  calculatedAt: timestamp("calculated_at").defaultNow(),
});

export const alternateHoroscopesRelations = relations(alternateHoroscopes, ({ one }) => ({
  user: one(users, { fields: [alternateHoroscopes.userId], references: [users.id] }),
}));

// Daily Cosmic Guidance
export const dailyCosmicGuidance = pgTable("daily_cosmic_guidance", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  overallEnergy: integer("overall_energy").default(50), // 0-100
  loveEnergy: integer("love_energy").default(50),
  socialEnergy: integer("social_energy").default(50),
  confidenceEnergy: integer("confidence_energy").default(50),
  moonPhase: varchar("moon_phase"),
  moonSign: varchar("moon_sign"),
  planetaryTransits: jsonb("planetary_transits"),
  dosToday: text("dos_today").array(), // Things to do
  dontsToday: text("donts_today").array(), // Things to avoid
  datingTip: text("dating_tip"),
  conversationStarter: text("conversation_starter"),
  affirmation: text("affirmation"),
  luckyHours: varchar("lucky_hours").array(), // Best times for love/socializing
  colorToWear: varchar("color_to_wear"),
  crystalRecommendation: varchar("crystal_recommendation"),
  viewed: boolean("viewed").default(false),
  xpEarned: integer("xp_earned").default(5),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyCosmicGuidanceRelations = relations(dailyCosmicGuidance, ({ one }) => ({
  user: one(users, { fields: [dailyCosmicGuidance.userId], references: [users.id] }),
}));

// Biorhythm Tracking
export const biorhythmReadings = pgTable("biorhythm_readings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  physical: integer("physical").default(0), // -100 to 100
  emotional: integer("emotional").default(0),
  intellectual: integer("intellectual").default(0),
  intuitive: integer("intuitive").default(0),
  spiritual: integer("spiritual").default(0),
  passion: integer("passion").default(0), // Love/romantic cycle
  overallScore: integer("overall_score").default(0),
  datingAdvice: text("dating_advice"),
  criticalDays: boolean("critical_days").default(false), // When cycles cross zero
  createdAt: timestamp("created_at").defaultNow(),
});

export const biorhythmReadingsRelations = relations(biorhythmReadings, ({ one }) => ({
  user: one(users, { fields: [biorhythmReadings.userId], references: [users.id] }),
}));

// Luck Indicators
export const luckIndicators = pgTable("luck_indicators", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  overallLuck: integer("overall_luck").default(50), // 0-100
  loveLuck: integer("love_luck").default(50),
  socialLuck: integer("social_luck").default(50),
  adventureLuck: integer("adventure_luck").default(50),
  luckyNumber: integer("lucky_number"),
  luckyColor: varchar("lucky_color"),
  luckyDirection: varchar("lucky_direction"),
  avoidNumber: integer("avoid_number"),
  avoidColor: varchar("avoid_color"),
  bestTimeForLove: varchar("best_time_for_love"),
  luckBooster: text("luck_booster"), // Tip to increase luck
  createdAt: timestamp("created_at").defaultNow(),
});

export const luckIndicatorsRelations = relations(luckIndicators, ({ one }) => ({
  user: one(users, { fields: [luckIndicators.userId], references: [users.id] }),
}));

// Crystals Library
export const crystals = pgTable("crystals", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull().unique(),
  color: varchar("color"),
  chakra: varchar("chakra"),
  element: varchar("element"),
  zodiacSigns: text("zodiac_signs").array(),
  properties: text("properties"),
  loveProperties: text("love_properties"),
  howToUse: text("how_to_use"),
  cleansing: text("cleansing"),
  affirmation: text("affirmation"),
  imageUrl: text("image_url"),
});

// User Crystal Collection
export const userCrystals = pgTable("user_crystals", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  crystalId: integer("crystal_id").notNull().references(() => crystals.id),
  isRecommended: boolean("is_recommended").default(false),
  dateAdded: timestamp("date_added").defaultNow(),
  notes: text("notes"),
});

export const userCrystalsRelations = relations(userCrystals, ({ one }) => ({
  user: one(users, { fields: [userCrystals.userId], references: [users.id] }),
  crystal: one(crystals, { fields: [userCrystals.crystalId], references: [crystals.id] }),
}));

// Affirmations Library
export const affirmations = pgTable("affirmations", {
  id: serial("id").primaryKey(),
  category: varchar("category").notNull(), // love, confidence, self_worth, attraction, healing, abundance
  text: text("text").notNull(),
  author: varchar("author"),
  zodiacRelevance: text("zodiac_relevance").array(),
  energyType: varchar("energy_type"), // calming, empowering, healing, manifesting
  bestTimeToUse: varchar("best_time_to_use"), // morning, evening, before_date, etc
});

// User Saved Affirmations
export const userAffirmations = pgTable("user_affirmations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  affirmationId: integer("affirmation_id").notNull().references(() => affirmations.id),
  timesUsed: integer("times_used").default(0),
  lastUsedAt: timestamp("last_used_at"),
  savedAt: timestamp("saved_at").defaultNow(),
});

export const userAffirmationsRelations = relations(userAffirmations, ({ one }) => ({
  user: one(users, { fields: [userAffirmations.userId], references: [users.id] }),
  affirmation: one(affirmations, { fields: [userAffirmations.affirmationId], references: [affirmations.id] }),
}));

// Rituals Library
export const rituals = pgTable("rituals", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull(),
  category: varchar("category").notNull(), // love_attraction, self_love, letting_go, new_moon, full_moon, manifestation
  moonPhase: varchar("moon_phase"), // new, waxing, full, waning, any
  duration: integer("duration"), // minutes
  difficulty: varchar("difficulty").default("beginner"), // beginner, intermediate, advanced
  ingredients: text("ingredients").array(),
  steps: jsonb("steps"), // Array of step objects
  intention: text("intention"),
  affirmation: text("affirmation"),
  bestDays: text("best_days").array(), // Friday for Venus energy, etc
  zodiacBest: text("zodiac_best").array(),
  xpReward: integer("xp_reward").default(25),
});

// User Completed Rituals
export const userRituals = pgTable("user_rituals", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  ritualId: integer("ritual_id").notNull().references(() => rituals.id),
  completedAt: timestamp("completed_at").defaultNow(),
  notes: text("notes"),
  rating: integer("rating"), // 1-5
  xpEarned: integer("xp_earned").default(0),
});

export const userRitualsRelations = relations(userRituals, ({ one }) => ({
  user: one(users, { fields: [userRituals.userId], references: [users.id] }),
  ritual: one(rituals, { fields: [userRituals.ritualId], references: [rituals.id] }),
}));

// Archetypes System
export const archetypes = pgTable("archetypes", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull().unique(),
  category: varchar("category").notNull(), // lover, seducer, romantic, mystic, hero, sage, etc
  symbol: varchar("symbol"),
  description: text("description"),
  lightQualities: text("light_qualities").array(),
  shadowQualities: text("shadow_qualities").array(),
  loveStyle: text("love_style"),
  attractionPattern: text("attraction_pattern"),
  growthPath: text("growth_path"),
  complementaryArchetypes: text("complementary_archetypes").array(),
  challengingArchetypes: text("challenging_archetypes").array(),
  famousExamples: text("famous_examples").array(),
  affirmation: text("affirmation"),
});

// User Archetypes
export const userArchetypes = pgTable("user_archetypes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  archetypeId: integer("archetype_id").notNull().references(() => archetypes.id),
  isPrimary: boolean("is_primary").default(false),
  strength: integer("strength").default(50), // 0-100
  discoveredAt: timestamp("discovered_at").defaultNow(),
});

export const userArchetypesRelations = relations(userArchetypes, ({ one }) => ({
  user: one(users, { fields: [userArchetypes.userId], references: [users.id] }),
  archetype: one(archetypes, { fields: [userArchetypes.archetypeId], references: [archetypes.id] }),
}));

// Moon Events & Tracking
export const moonEvents = pgTable("moon_events", {
  id: serial("id").primaryKey(),
  eventType: varchar("event_type").notNull(), // new_moon, full_moon, eclipse, supermoon
  moonSign: varchar("moon_sign"),
  date: timestamp("date").notNull(),
  description: text("description"),
  loveEnergy: text("love_energy"),
  ritualSuggestion: text("ritual_suggestion"),
  affectsZodiac: text("affects_zodiac").array(),
  intensity: integer("intensity").default(50), // 0-100
});

// Retrograde Tracking
export const retrogrades = pgTable("retrogrades", {
  id: serial("id").primaryKey(),
  planet: varchar("planet").notNull(), // mercury, venus, mars, etc
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  zodiacSign: varchar("zodiac_sign"),
  affectsAreas: text("affects_areas").array(), // communication, love, action, etc
  dosAdvice: text("dos_advice").array(),
  dontsAdvice: text("donts_advice").array(),
  loveImpact: text("love_impact"),
  datingAdvice: text("dating_advice"),
});

// Cosmic Achievements (Divination-specific)
export const cosmicAchievements = pgTable("cosmic_achievements", {
  id: serial("id").primaryKey(),
  code: varchar("code").unique().notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category").notNull(), // tarot, astrology, rituals, crystals, etc
  icon: varchar("icon").default("✨"),
  requirement: varchar("requirement"),
  threshold: integer("threshold").default(1),
  xpReward: integer("xp_reward").default(50),
  apReward: integer("ap_reward").default(10),
});

// User Cosmic Achievements
export const userCosmicAchievements = pgTable("user_cosmic_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  achievementId: integer("achievement_id").notNull().references(() => cosmicAchievements.id),
  progress: integer("progress").default(0),
  unlockedAt: timestamp("unlocked_at"),
});

export const userCosmicAchievementsRelations = relations(userCosmicAchievements, ({ one }) => ({
  user: one(users, { fields: [userCosmicAchievements.userId], references: [users.id] }),
  achievement: one(cosmicAchievements, { fields: [userCosmicAchievements.achievementId], references: [cosmicAchievements.id] }),
}));

// Watch Together (Remote Date with Video)
export const watchRooms = pgTable("watch_rooms", {
  id: serial("id").primaryKey(),
  hostId: varchar("host_id").notNull().references(() => users.id),
  roomCode: varchar("room_code").notNull().unique(),
  videoUrl: text("video_url").notNull(),
  videoTitle: varchar("video_title"),
  status: varchar("status").default("waiting"), // waiting, active, completed
  syncScore: integer("sync_score").default(0), // 0-100 chemistry score
  totalReactions: integer("total_reactions").default(0),
  pollsCreated: integer("polls_created").default(0),
  xpAwarded: integer("xp_awarded").default(0),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  // Event-related fields (when room is created as a scheduled event)
  isEvent: boolean("is_event").default(false),
  visibility: varchar("visibility").default("private"), // public, private
  scheduledAt: timestamp("scheduled_at"),
  description: text("description"),
  capacity: integer("capacity").default(2), // max participants allowed
  rsvpCount: integer("rsvp_count").default(0),
});

export const watchRoomParticipants = pgTable("watch_room_participants", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull().references(() => watchRooms.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").default("guest"), // host, guest
  rsvpStatus: varchar("rsvp_status").default("confirmed"), // pending, confirmed, cancelled (for events)
  reactionCount: integer("reaction_count").default(0),
  pollVotes: integer("poll_votes").default(0),
  joinedAt: timestamp("joined_at").defaultNow(),
  leftAt: timestamp("left_at"),
});

export const watchRoomReactions = pgTable("watch_room_reactions", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull().references(() => watchRooms.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  emoji: varchar("emoji").notNull(), // 👍 👎 😂 😬 🔥
  videoTimestamp: integer("video_timestamp"), // seconds into video
  createdAt: timestamp("created_at").defaultNow(),
});

export const watchRoomPolls = pgTable("watch_room_polls", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull().references(() => watchRooms.id),
  question: varchar("question").notNull(),
  pollType: varchar("poll_type").notNull(), // yes_no, rating, binary
  options: jsonb("options"), // for binary: ["Cringe", "Iconic"]
  status: varchar("status").default("active"), // active, closed
  createdAt: timestamp("created_at").defaultNow(),
  closedAt: timestamp("closed_at"),
});

export const watchRoomPollVotes = pgTable("watch_room_poll_votes", {
  id: serial("id").primaryKey(),
  pollId: integer("poll_id").notNull().references(() => watchRoomPolls.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  vote: varchar("vote").notNull(), // "yes", "no", "1"-"5", or custom option
  createdAt: timestamp("created_at").defaultNow(),
});

export const watchRoomsRelations = relations(watchRooms, ({ one, many }) => ({
  host: one(users, { fields: [watchRooms.hostId], references: [users.id] }),
  participants: many(watchRoomParticipants),
  reactions: many(watchRoomReactions),
  polls: many(watchRoomPolls),
}));

export const watchRoomParticipantsRelations = relations(watchRoomParticipants, ({ one }) => ({
  room: one(watchRooms, { fields: [watchRoomParticipants.roomId], references: [watchRooms.id] }),
  user: one(users, { fields: [watchRoomParticipants.userId], references: [users.id] }),
}));

export const watchRoomReactionsRelations = relations(watchRoomReactions, ({ one }) => ({
  room: one(watchRooms, { fields: [watchRoomReactions.roomId], references: [watchRooms.id] }),
  user: one(users, { fields: [watchRoomReactions.userId], references: [users.id] }),
}));

export const watchRoomPollsRelations = relations(watchRoomPolls, ({ one, many }) => ({
  room: one(watchRooms, { fields: [watchRoomPolls.roomId], references: [watchRooms.id] }),
  votes: many(watchRoomPollVotes),
}));

export const watchRoomPollVotesRelations = relations(watchRoomPollVotes, ({ one }) => ({
  poll: one(watchRoomPolls, { fields: [watchRoomPollVotes.pollId], references: [watchRoomPolls.id] }),
  user: one(users, { fields: [watchRoomPollVotes.userId], references: [users.id] }),
}));

// Speed Dating Insert Schemas
export const insertSpeedDatePreferencesSchema = createInsertSchema(speedDatePreferences).omit({ id: true, updatedAt: true });
export const insertSpeedDateSessionSchema = createInsertSchema(speedDateSessions).omit({ id: true, createdAt: true });
export const insertSpeedDateFeedbackSchema = createInsertSchema(speedDateFeedback).omit({ id: true, createdAt: true });
export const insertSpeedDateConnectionSchema = createInsertSchema(speedDateConnections).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSpeedDatePromptSchema = createInsertSchema(speedDatePrompts).omit({ id: true, createdAt: true });
export const insertSpeedDateEventSchema = createInsertSchema(speedDateEvents).omit({ id: true, createdAt: true });
export const insertSpeedDateEventRegistrationSchema = createInsertSchema(speedDateEventRegistrations).omit({ id: true, registeredAt: true });
export const insertSpeedDateEventMatchSchema = createInsertSchema(speedDateEventMatches).omit({ id: true, createdAt: true });
export const insertSpeedDateSpectatorSchema = createInsertSchema(speedDateSpectators).omit({ id: true, joinedAt: true });
export const insertSpeedDateBoostSchema = createInsertSchema(speedDateBoosts).omit({ id: true, createdAt: true });
export const insertSpeedDateStatsSchema = createInsertSchema(speedDateStats).omit({ id: true, updatedAt: true });

// Insert schemas for community tables
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export const insertDmThreadSchema = createInsertSchema(dmThreads).omit({ id: true, createdAt: true });
export const insertDmMessageSchema = createInsertSchema(dmMessages).omit({ id: true, createdAt: true });
export const insertClubMessageSchema = createInsertSchema(clubMessages).omit({ id: true, createdAt: true });
export const insertClubEventSchema = createInsertSchema(clubEvents).omit({ id: true, createdAt: true });
export const insertClubEventParticipantSchema = createInsertSchema(clubEventParticipants).omit({ id: true, joinedAt: true });
export const insertWeeklyChallengeSchema = createInsertSchema(weeklyChallenges).omit({ id: true, createdAt: true });
export const insertWeeklyChallengeParticipantSchema = createInsertSchema(weeklyChallengeParticipants).omit({ id: true, joinedAt: true });
export const insertRizzMomentSchema = createInsertSchema(rizzMoments).omit({ id: true, createdAt: true });
export const insertFollowSuggestionSchema = createInsertSchema(followSuggestions).omit({ id: true, createdAt: true });

// Rizz Battles schemas
export const insertRizzDuelSchema = createInsertSchema(rizzDuels).omit({ id: true, createdAt: true });
export const insertDuelRoundSchema = createInsertSchema(duelRounds).omit({ id: true, createdAt: true });
export const insertDuelSpectatorSchema = createInsertSchema(duelSpectators).omit({ id: true, joinedAt: true });
export const insertDuelVoteSchema = createInsertSchema(duelVotes).omit({ id: true, createdAt: true });

// Power-ups & Auras schemas
export const insertUserInventorySchema = createInsertSchema(userInventory).omit({ id: true, purchasedAt: true });
export const insertAuraSchema = createInsertSchema(auras).omit({ id: true });
export const insertUserAuraSchema = createInsertSchema(userAuras).omit({ id: true, unlockedAt: true });

// Mentorship schemas
export const insertMentorProfileSchema = createInsertSchema(mentorProfiles).omit({ id: true, createdAt: true });
export const insertMentorshipSchema = createInsertSchema(mentorships).omit({ id: true, createdAt: true });
export const insertMentorSessionSchema = createInsertSchema(mentorSessions).omit({ id: true, createdAt: true });
export const insertMentorReviewSchema = createInsertSchema(mentorReviews).omit({ id: true, createdAt: true });

// Cosmic & Divination schemas
export const insertTarotReadingSchema = createInsertSchema(tarotReadings).omit({ id: true, createdAt: true });
export const insertDailyCardSchema = createInsertSchema(dailyCards).omit({ id: true, drawnAt: true });
export const insertPalmReadingSchema = createInsertSchema(palmReadings).omit({ id: true, createdAt: true });
export const insertIChingReadingSchema = createInsertSchema(iChingReadings).omit({ id: true, createdAt: true });
export const insertLoveCardReadingSchema = createInsertSchema(loveCardReadings).omit({ id: true, createdAt: true });
export const insertAstrocartographyReportSchema = createInsertSchema(astrocartographyReports).omit({ id: true, generatedAt: true });
export const insertAlternateHoroscopeSchema = createInsertSchema(alternateHoroscopes).omit({ id: true, calculatedAt: true });
export const insertDailyCosmicGuidanceSchema = createInsertSchema(dailyCosmicGuidance).omit({ id: true, createdAt: true });
export const insertBiorhythmReadingSchema = createInsertSchema(biorhythmReadings).omit({ id: true, createdAt: true });
export const insertLuckIndicatorSchema = createInsertSchema(luckIndicators).omit({ id: true, createdAt: true });
export const insertCrystalSchema = createInsertSchema(crystals).omit({ id: true });
export const insertUserCrystalSchema = createInsertSchema(userCrystals).omit({ id: true, dateAdded: true });
export const insertAffirmationSchema = createInsertSchema(affirmations).omit({ id: true });
export const insertUserAffirmationSchema = createInsertSchema(userAffirmations).omit({ id: true, savedAt: true });
export const insertRitualSchema = createInsertSchema(rituals).omit({ id: true });
export const insertUserRitualSchema = createInsertSchema(userRituals).omit({ id: true, completedAt: true });
export const insertArchetypeSchema = createInsertSchema(archetypes).omit({ id: true });
export const insertUserArchetypeSchema = createInsertSchema(userArchetypes).omit({ id: true, discoveredAt: true });
export const insertMoonEventSchema = createInsertSchema(moonEvents).omit({ id: true });
export const insertRetrogradeSchema = createInsertSchema(retrogrades).omit({ id: true });
export const insertCosmicAchievementSchema = createInsertSchema(cosmicAchievements).omit({ id: true });
export const insertUserCosmicAchievementSchema = createInsertSchema(userCosmicAchievements).omit({ id: true });

// Watch Together schemas
export const insertWatchRoomSchema = createInsertSchema(watchRooms).omit({ id: true, createdAt: true });
export const insertWatchRoomParticipantSchema = createInsertSchema(watchRoomParticipants).omit({ id: true, joinedAt: true });
export const insertWatchRoomReactionSchema = createInsertSchema(watchRoomReactions).omit({ id: true, createdAt: true });
export const insertWatchRoomPollSchema = createInsertSchema(watchRoomPolls).omit({ id: true, createdAt: true });
export const insertWatchRoomPollVoteSchema = createInsertSchema(watchRoomPollVotes).omit({ id: true, createdAt: true });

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
export type InsertPowerUp = z.infer<typeof insertPowerUpSchema>;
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
export type SaphiraCoachSession = typeof saphiraCoachSessions.$inferSelect;
export type InsertSaphiraCoachSession = z.infer<typeof insertSaphiraCoachSessionSchema>;
export type SaphiraCoachMessage = typeof saphiraCoachMessages.$inferSelect;
export type InsertSaphiraCoachMessage = z.infer<typeof insertSaphiraCoachMessageSchema>;
export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type Coach = typeof coaches.$inferSelect;
export type InsertCoach = z.infer<typeof insertCoachSchema>;
export type CoachClient = typeof coachClients.$inferSelect;
export type InsertCoachClient = z.infer<typeof insertCoachClientSchema>;
export type CoachPackage = typeof coachPackages.$inferSelect;
export type InsertCoachPackage = z.infer<typeof insertCoachPackageSchema>;
export type CoachSession = typeof coachSessions.$inferSelect;
export type InsertCoachSession = z.infer<typeof insertCoachSessionSchema>;
export type ClientMilestone = typeof clientMilestones.$inferSelect;
export type InsertClientMilestone = z.infer<typeof insertClientMilestoneSchema>;
export type ClientAssignment = typeof clientAssignments.$inferSelect;
export type InsertClientAssignment = z.infer<typeof insertClientAssignmentSchema>;
export type CoachPlaybook = typeof coachPlaybooks.$inferSelect;
export type InsertCoachPlaybook = z.infer<typeof insertCoachPlaybookSchema>;
export type CoachAnalytics = typeof coachAnalytics.$inferSelect;
export type InsertCoachAnalytics = z.infer<typeof insertCoachAnalyticsSchema>;
export type UserBirthData = typeof userBirthData.$inferSelect;
export type InsertUserBirthData = z.infer<typeof insertUserBirthDataSchema>;
export type UserAstroProfile = typeof userAstroProfiles.$inferSelect;
export type InsertUserAstroProfile = z.infer<typeof insertUserAstroProfileSchema>;
export type UserHumanDesign = typeof userHumanDesign.$inferSelect;
export type InsertUserHumanDesign = z.infer<typeof insertUserHumanDesignSchema>;
export type UserPersonalityDimension = typeof userPersonalityDimensions.$inferSelect;
export type InsertUserPersonalityDimension = z.infer<typeof insertUserPersonalityDimensionSchema>;
export type UserCompatibilityScore = typeof userCompatibilityScores.$inferSelect;
export type InsertUserCompatibilityScore = z.infer<typeof insertUserCompatibilityScoreSchema>;
export type CompatibilityResult = typeof compatibilityResults.$inferSelect;
export type InsertCompatibilityResult = z.infer<typeof insertCompatibilityResultSchema>;
export type UserEnneagramProfile = typeof userEnneagramProfiles.$inferSelect;
export type InsertUserEnneagramProfile = z.infer<typeof insertUserEnneagramProfileSchema>;
export type CosmicEvent = typeof cosmicEvents.$inferSelect;
export type InsertCosmicEvent = z.infer<typeof insertCosmicEventSchema>;
export type UserEventPreferences = typeof userEventPreferences.$inferSelect;
export type InsertUserEventPreferences = z.infer<typeof insertUserEventPreferencesSchema>;
export type UserEventRsvp = typeof userEventRsvps.$inferSelect;
export type InsertUserEventRsvp = z.infer<typeof insertUserEventRsvpSchema>;
export type EventAttendeeMatch = typeof eventAttendeeMatches.$inferSelect;
export type InsertEventAttendeeMatch = z.infer<typeof insertEventAttendeeMatchSchema>;

// Community Engagement Types
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type DmThread = typeof dmThreads.$inferSelect;
export type InsertDmThread = z.infer<typeof insertDmThreadSchema>;
export type DmMessage = typeof dmMessages.$inferSelect;
export type InsertDmMessage = z.infer<typeof insertDmMessageSchema>;
export type ClubMessage = typeof clubMessages.$inferSelect;
export type InsertClubMessage = z.infer<typeof insertClubMessageSchema>;
export type ClubEvent = typeof clubEvents.$inferSelect;
export type InsertClubEvent = z.infer<typeof insertClubEventSchema>;
export type ClubEventParticipant = typeof clubEventParticipants.$inferSelect;
export type InsertClubEventParticipant = z.infer<typeof insertClubEventParticipantSchema>;
export type WeeklyChallenge = typeof weeklyChallenges.$inferSelect;
export type InsertWeeklyChallenge = z.infer<typeof insertWeeklyChallengeSchema>;
export type WeeklyChallengeParticipant = typeof weeklyChallengeParticipants.$inferSelect;
export type InsertWeeklyChallengeParticipant = z.infer<typeof insertWeeklyChallengeParticipantSchema>;
export type RizzMoment = typeof rizzMoments.$inferSelect;
export type InsertRizzMoment = z.infer<typeof insertRizzMomentSchema>;
export type FollowSuggestion = typeof followSuggestions.$inferSelect;
export type InsertFollowSuggestion = z.infer<typeof insertFollowSuggestionSchema>;

// Rizz Battles Types
export type RizzDuel = typeof rizzDuels.$inferSelect;
export type InsertRizzDuel = z.infer<typeof insertRizzDuelSchema>;
export type DuelRound = typeof duelRounds.$inferSelect;
export type InsertDuelRound = z.infer<typeof insertDuelRoundSchema>;
export type DuelSpectator = typeof duelSpectators.$inferSelect;
export type InsertDuelSpectator = z.infer<typeof insertDuelSpectatorSchema>;
export type DuelVote = typeof duelVotes.$inferSelect;
export type InsertDuelVote = z.infer<typeof insertDuelVoteSchema>;

// Power-ups & Auras Types
export type UserInventory = typeof userInventory.$inferSelect;
export type InsertUserInventory = z.infer<typeof insertUserInventorySchema>;
export type Aura = typeof auras.$inferSelect;
export type InsertAura = z.infer<typeof insertAuraSchema>;
export type UserAura = typeof userAuras.$inferSelect;
export type InsertUserAura = z.infer<typeof insertUserAuraSchema>;

// Mentorship Types
export type MentorProfile = typeof mentorProfiles.$inferSelect;
export type InsertMentorProfile = z.infer<typeof insertMentorProfileSchema>;
export type Mentorship = typeof mentorships.$inferSelect;
export type InsertMentorship = z.infer<typeof insertMentorshipSchema>;
export type MentorSession = typeof mentorSessions.$inferSelect;
export type InsertMentorSession = z.infer<typeof insertMentorSessionSchema>;
export type MentorReview = typeof mentorReviews.$inferSelect;
export type InsertMentorReview = z.infer<typeof insertMentorReviewSchema>;

// Live Speed Dating Types
export type SpeedDatePreferences = typeof speedDatePreferences.$inferSelect;
export type InsertSpeedDatePreferences = z.infer<typeof insertSpeedDatePreferencesSchema>;
export type SpeedDateSession = typeof speedDateSessions.$inferSelect;
export type InsertSpeedDateSession = z.infer<typeof insertSpeedDateSessionSchema>;
export type SpeedDateFeedback = typeof speedDateFeedback.$inferSelect;
export type InsertSpeedDateFeedback = z.infer<typeof insertSpeedDateFeedbackSchema>;
export type SpeedDateConnection = typeof speedDateConnections.$inferSelect;
export type InsertSpeedDateConnection = z.infer<typeof insertSpeedDateConnectionSchema>;
export type SpeedDatePrompt = typeof speedDatePrompts.$inferSelect;
export type InsertSpeedDatePrompt = z.infer<typeof insertSpeedDatePromptSchema>;
export type SpeedDateEvent = typeof speedDateEvents.$inferSelect;
export type InsertSpeedDateEvent = z.infer<typeof insertSpeedDateEventSchema>;
export type SpeedDateEventRegistration = typeof speedDateEventRegistrations.$inferSelect;
export type InsertSpeedDateEventRegistration = z.infer<typeof insertSpeedDateEventRegistrationSchema>;
export type SpeedDateEventMatch = typeof speedDateEventMatches.$inferSelect;
export type InsertSpeedDateEventMatch = z.infer<typeof insertSpeedDateEventMatchSchema>;
export type SpeedDateSpectator = typeof speedDateSpectators.$inferSelect;
export type InsertSpeedDateSpectator = z.infer<typeof insertSpeedDateSpectatorSchema>;
export type SpeedDateBoost = typeof speedDateBoosts.$inferSelect;
export type InsertSpeedDateBoost = z.infer<typeof insertSpeedDateBoostSchema>;
export type SpeedDateStats = typeof speedDateStats.$inferSelect;
export type InsertSpeedDateStats = z.infer<typeof insertSpeedDateStatsSchema>;

// Cosmic & Divination Types
export type TarotReading = typeof tarotReadings.$inferSelect;
export type InsertTarotReading = z.infer<typeof insertTarotReadingSchema>;
export type DailyCard = typeof dailyCards.$inferSelect;
export type InsertDailyCard = z.infer<typeof insertDailyCardSchema>;
export type PalmReading = typeof palmReadings.$inferSelect;
export type InsertPalmReading = z.infer<typeof insertPalmReadingSchema>;
export type IChingReading = typeof iChingReadings.$inferSelect;
export type InsertIChingReading = z.infer<typeof insertIChingReadingSchema>;
export type LoveCardReading = typeof loveCardReadings.$inferSelect;
export type InsertLoveCardReading = z.infer<typeof insertLoveCardReadingSchema>;
export type AstrocartographyReport = typeof astrocartographyReports.$inferSelect;
export type InsertAstrocartographyReport = z.infer<typeof insertAstrocartographyReportSchema>;
export type AlternateHoroscope = typeof alternateHoroscopes.$inferSelect;
export type InsertAlternateHoroscope = z.infer<typeof insertAlternateHoroscopeSchema>;
export type DailyCosmicGuidance = typeof dailyCosmicGuidance.$inferSelect;
export type InsertDailyCosmicGuidance = z.infer<typeof insertDailyCosmicGuidanceSchema>;
export type BiorhythmReading = typeof biorhythmReadings.$inferSelect;
export type InsertBiorhythmReading = z.infer<typeof insertBiorhythmReadingSchema>;
export type LuckIndicator = typeof luckIndicators.$inferSelect;
export type InsertLuckIndicator = z.infer<typeof insertLuckIndicatorSchema>;
export type Crystal = typeof crystals.$inferSelect;
export type InsertCrystal = z.infer<typeof insertCrystalSchema>;
export type UserCrystal = typeof userCrystals.$inferSelect;
export type InsertUserCrystal = z.infer<typeof insertUserCrystalSchema>;
export type Affirmation = typeof affirmations.$inferSelect;
export type InsertAffirmation = z.infer<typeof insertAffirmationSchema>;
export type UserAffirmation = typeof userAffirmations.$inferSelect;
export type InsertUserAffirmation = z.infer<typeof insertUserAffirmationSchema>;
export type Ritual = typeof rituals.$inferSelect;
export type InsertRitual = z.infer<typeof insertRitualSchema>;
export type UserRitual = typeof userRituals.$inferSelect;
export type InsertUserRitual = z.infer<typeof insertUserRitualSchema>;
export type Archetype = typeof archetypes.$inferSelect;
export type InsertArchetype = z.infer<typeof insertArchetypeSchema>;
export type UserArchetype = typeof userArchetypes.$inferSelect;
export type InsertUserArchetype = z.infer<typeof insertUserArchetypeSchema>;
export type MoonEvent = typeof moonEvents.$inferSelect;
export type InsertMoonEvent = z.infer<typeof insertMoonEventSchema>;
export type Retrograde = typeof retrogrades.$inferSelect;
export type InsertRetrograde = z.infer<typeof insertRetrogradeSchema>;
export type CosmicAchievement = typeof cosmicAchievements.$inferSelect;
export type InsertCosmicAchievement = z.infer<typeof insertCosmicAchievementSchema>;
export type UserCosmicAchievement = typeof userCosmicAchievements.$inferSelect;
export type InsertUserCosmicAchievement = z.infer<typeof insertUserCosmicAchievementSchema>;

// ================== SACRED RIZZ COURSE ==================

// Course Levels - The 5 core levels
export const courseLevels = pgTable("course_levels", {
  id: serial("id").primaryKey(),
  levelNumber: integer("level_number").notNull().unique(),
  title: varchar("title").notNull(),
  subtitle: varchar("subtitle").notNull(),
  skill: varchar("skill").notNull(),
  coreProblem: text("core_problem").notNull(),
  whatTheyLearn: text("what_they_learn").array().notNull(),
  icon: varchar("icon").notNull(),
  color: varchar("color").notNull(),
  passCriteria: text("pass_criteria").array().notNull(),
  realLifeChallenge: text("real_life_challenge").notNull(),
  voicePractices: text("voice_practices").array().notNull(),
  requiredScore: integer("required_score").default(70),
  xpReward: integer("xp_reward").default(100),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCourseLevelSchema = createInsertSchema(courseLevels).omit({ id: true, createdAt: true });

// Course Lessons - Lessons within each level
export const courseLessons = pgTable("course_lessons", {
  id: serial("id").primaryKey(),
  levelId: integer("level_id").notNull().references(() => courseLevels.id),
  lessonNumber: integer("lesson_number").notNull(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  content: text("content"),
  videoUrl: varchar("video_url"),
  duration: integer("duration"),
  xpReward: integer("xp_reward").default(25),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCourseLessonSchema = createInsertSchema(courseLessons).omit({ id: true, createdAt: true });

// User Course Progress - Track user progress through course
export const userCourseProgress = pgTable("user_course_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  levelId: integer("level_id").notNull().references(() => courseLevels.id),
  lessonId: integer("lesson_id").references(() => courseLessons.id),
  status: varchar("status").default("locked"),
  highestScore: integer("highest_score").default(0),
  attempts: integer("attempts").default(0),
  completedAt: timestamp("completed_at"),
  unlockedAt: timestamp("unlocked_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserCourseProgressSchema = createInsertSchema(userCourseProgress).omit({ id: true, createdAt: true, updatedAt: true });

// Course Practice Scores - Voice practice session results
export const coursePracticeScores = pgTable("course_practice_scores", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  levelId: integer("level_id").notNull().references(() => courseLevels.id),
  practiceType: varchar("practice_type").notNull(),
  score: integer("score").notNull(),
  breath: integer("breath").default(0),
  tone: integer("tone").default(0),
  pace: integer("pace").default(0),
  emotionalCongruence: integer("emotional_congruence").default(0),
  resistanceResponse: integer("resistance_response").default(0),
  transcript: text("transcript"),
  feedback: text("feedback"),
  passed: boolean("passed").default(false),
  duration: integer("duration").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCoursePracticeScoreSchema = createInsertSchema(coursePracticeScores).omit({ id: true, createdAt: true });

// Course Types
export type CourseLevel = typeof courseLevels.$inferSelect;
export type InsertCourseLevel = z.infer<typeof insertCourseLevelSchema>;
export type CourseLesson = typeof courseLessons.$inferSelect;
export type InsertCourseLesson = z.infer<typeof insertCourseLessonSchema>;
export type UserCourseProgress = typeof userCourseProgress.$inferSelect;
export type InsertUserCourseProgress = z.infer<typeof insertUserCourseProgressSchema>;
export type CoursePracticeScore = typeof coursePracticeScores.$inferSelect;
export type InsertCoursePracticeScore = z.infer<typeof insertCoursePracticeScoreSchema>;

// Watch Together Types
export type WatchRoom = typeof watchRooms.$inferSelect;
export type InsertWatchRoom = z.infer<typeof insertWatchRoomSchema>;
export type WatchRoomParticipant = typeof watchRoomParticipants.$inferSelect;
export type InsertWatchRoomParticipant = z.infer<typeof insertWatchRoomParticipantSchema>;
export type WatchRoomReaction = typeof watchRoomReactions.$inferSelect;
export type InsertWatchRoomReaction = z.infer<typeof insertWatchRoomReactionSchema>;
export type WatchRoomPoll = typeof watchRoomPolls.$inferSelect;
export type InsertWatchRoomPoll = z.infer<typeof insertWatchRoomPollSchema>;
export type WatchRoomPollVote = typeof watchRoomPollVotes.$inferSelect;
export type InsertWatchRoomPollVote = z.infer<typeof insertWatchRoomPollVoteSchema>;

// Re-export chat models for integrations
export * from "./models/chat";
