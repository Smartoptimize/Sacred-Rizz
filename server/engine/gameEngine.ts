import { db } from "../db";
import { users, quests, userQuests, dailyRewards, powerUps, userPowerUps } from "@shared/schema";
import { eq, sql, and, gte, lte } from "drizzle-orm";
import { calculateStreak } from "./streakEngine";
import { checkAndGrantAchievements } from "./achievementEngine";
import type { User } from "@shared/schema";

// XP curve: XP needed for each level
export function getXpForLevel(level: number): number {
  // Exponential curve with base
  return Math.floor(100 * Math.pow(1.15, level - 1));
}

export function getTotalXpForLevel(level: number): number {
  let total = 0;
  for (let i = 1; i < level; i++) {
    total += getXpForLevel(i);
  }
  return total;
}

export function getLevelFromTotalXp(totalXp: number): { level: number; xpInLevel: number; xpToNextLevel: number } {
  let level = 1;
  let xpRemaining = totalXp;
  
  while (xpRemaining >= getXpForLevel(level) && level < 100) {
    xpRemaining -= getXpForLevel(level);
    level++;
  }
  
  return {
    level,
    xpInLevel: xpRemaining,
    xpToNextLevel: getXpForLevel(level),
  };
}

// Daily reward system - MVP Spec aligned
// XP is minimal for passive login; AP is the main reward for consistency
// Real XP comes from practice and exposure, not just showing up
const DAILY_REWARDS = [
  { day: 1, xp: 10, ap: 25, bonus: null },
  { day: 2, xp: 10, ap: 30, bonus: null },
  { day: 3, xp: 15, ap: 40, bonus: "streak_shield" },
  { day: 4, xp: 15, ap: 50, bonus: null },
  { day: 5, xp: 20, ap: 60, bonus: null },
  { day: 6, xp: 20, ap: 75, bonus: "ap_boost" },
  { day: 7, xp: 25, ap: 150, bonus: "mystery_box" },
];

export async function claimDailyReward(userId: string): Promise<{
  success: boolean;
  reward?: { xp: number; ap: number; bonus: string | null; day: number };
  error?: string;
}> {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return { success: false, error: "User not found" };
  
  const now = new Date();
  const lastClaim = user.lastDailyBonusAt ? new Date(user.lastDailyBonusAt) : null;
  
  // Check if already claimed today
  if (lastClaim && isSameDay(now, lastClaim)) {
    return { success: false, error: "Already claimed today" };
  }
  
  // Calculate which day in the cycle
  let day = 1;
  if (lastClaim) {
    const hoursSinceLast = (now.getTime() - lastClaim.getTime()) / (1000 * 60 * 60);
    if (hoursSinceLast < 48) {
      day = ((user.dailyBonusDay || 0) % 7) + 1;
    }
  }
  
  const reward = DAILY_REWARDS[day - 1];
  
  // Apply God Mode multiplier
  const xpReward = user.godModeActive ? reward.xp * 2 : reward.xp;
  const apReward = user.godModeActive ? reward.ap * 2 : reward.ap;
  
  // Recalculate level with new XP
  const newTotalXp = (user.totalXp || 0) + xpReward;
  const levelInfo = getLevelFromTotalXp(newTotalXp);
  
  // Update user with proper level recalculation
  await db.update(users)
    .set({
      xp: levelInfo.xpInLevel,
      xpToNextLevel: levelInfo.xpToNextLevel,
      totalXp: newTotalXp,
      level: levelInfo.level,
      ap: sql`${users.ap} + ${apReward}`,
      dailyBonusClaimed: true,
      dailyBonusDay: day,
      lastDailyBonusAt: now,
      updatedAt: now,
    })
    .where(eq(users.id, userId));
  
  // Log the daily reward
  await db.insert(dailyRewards).values({
    userId,
    day,
    xpReward,
    apReward,
    bonusType: reward.bonus,
  });
  
  return { success: true, reward: { xp: xpReward, ap: apReward, bonus: reward.bonus, day } };
}

function isSameDay(d1: Date, d2: Date): boolean {
  return d1.toDateString() === d2.toDateString();
}

// Session completion with full gamification
export interface SessionResult {
  score: number;
  confidence: number;
  warmth: number;
  playfulness: number;
  courage: number;
  presence: number;
}

export interface GameRewards {
  baseXp: number;
  bonusXp: number;
  totalXp: number;
  ap: number;
  newLevel: number;
  leveledUp: boolean;
  streak: number;
  streakBonus: number;
  combo: number;
  comboMultiplier: number;
  achievements: string[];
  godModeActive: boolean;
}

export async function processSessionCompletion(
  userId: string,
  sessionResult: SessionResult
): Promise<GameRewards> {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) throw new Error("User not found");
  
  // Calculate streak
  const streakResult = calculateStreak(user);
  
  // Calculate combo
  const combo = calculateCombo(user, sessionResult.score);
  
  // Base XP from score
  let baseXp = Math.floor(sessionResult.score * 2);
  
  // Bonus XP calculations
  let bonusXp = 0;
  
  // Streak bonus
  bonusXp += streakResult.streakBonus;
  
  // Combo multiplier
  const comboMultiplier = getComboMultiplier(combo);
  
  // Perfect score bonus
  if (sessionResult.score >= 100) {
    bonusXp += 250;
  } else if (sessionResult.score >= 90) {
    bonusXp += 100;
  } else if (sessionResult.score >= 80) {
    bonusXp += 50;
  }
  
  // Apply multipliers
  let totalXp = Math.floor((baseXp + bonusXp) * (streakResult.multiplier / 100) * comboMultiplier);
  
  // God Mode doubles all XP
  if (user.godModeActive && user.godModeExpires && new Date(user.godModeExpires) > new Date()) {
    totalXp *= 2;
  }
  
  // AP reward
  let ap = Math.floor(sessionResult.score / 10);
  if (user.godModeActive) ap *= 2;
  
  // Calculate new level
  const newTotalXp = (user.totalXp || 0) + totalXp;
  const levelInfo = getLevelFromTotalXp(newTotalXp);
  const leveledUp = levelInfo.level > (user.level || 1);
  
  // Update user stats
  const now = new Date();
  await db.update(users)
    .set({
      xp: levelInfo.xpInLevel,
      xpToNextLevel: levelInfo.xpToNextLevel,
      totalXp: newTotalXp,
      level: levelInfo.level,
      ap: sql`${users.ap} + ${ap}`,
      streak: streakResult.streak,
      longestStreak: streakResult.longestStreak,
      lastPlayedAt: now,
      totalSessions: sql`${users.totalSessions} + 1`,
      highestScore: sql`GREATEST(${users.highestScore}, ${sessionResult.score})`,
      currentCombo: combo,
      highestCombo: sql`GREATEST(${users.highestCombo}, ${combo})`,
      perfectScores: sessionResult.score >= 100 ? sql`${users.perfectScores} + 1` : users.perfectScores,
      updatedAt: now,
    })
    .where(eq(users.id, userId));
  
  // Check achievements
  const achievements = await checkAndGrantAchievements(userId, {
    level: levelInfo.level,
    streak: streakResult.streak,
    score: sessionResult.score,
    combo,
    totalSessions: (user.totalSessions || 0) + 1,
    prestigeLevel: user.prestigeLevel || 0,
  });
  
  return {
    baseXp,
    bonusXp,
    totalXp,
    ap,
    newLevel: levelInfo.level,
    leveledUp,
    streak: streakResult.streak,
    streakBonus: streakResult.streakBonus,
    combo,
    comboMultiplier,
    achievements,
    godModeActive: !!user.godModeActive,
  };
}

function calculateCombo(user: User, score: number): number {
  const lastPlayed = user.lastPlayedAt ? new Date(user.lastPlayedAt) : null;
  const now = new Date();
  
  // Combo resets if more than 2 hours since last session or score < 60
  if (score < 60) return 0;
  
  if (!lastPlayed) return 1;
  
  const hoursSinceLast = (now.getTime() - lastPlayed.getTime()) / (1000 * 60 * 60);
  if (hoursSinceLast > 2) return 1;
  
  return (user.currentCombo || 0) + 1;
}

function getComboMultiplier(combo: number): number {
  if (combo >= 25) return 3.0;
  if (combo >= 15) return 2.5;
  if (combo >= 10) return 2.0;
  if (combo >= 5) return 1.5;
  if (combo >= 3) return 1.25;
  return 1.0;
}

// God Mode activation
export async function activateGodMode(userId: string, durationHours: number = 24): Promise<boolean> {
  const apCost = durationHours === 24 ? 500 : durationHours === 168 ? 2500 : 500;
  
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user || (user.ap || 0) < apCost) return false;
  
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + durationHours);
  
  await db.update(users)
    .set({
      ap: sql`${users.ap} - ${apCost}`,
      godModeActive: true,
      godModeExpires: expiresAt,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  
  await checkAndGrantAchievements(userId, {});
  
  return true;
}

// Prestige system
export async function prestige(userId: string): Promise<{ success: boolean; prestigeLevel?: number; apBonus?: number }> {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user || (user.level || 1) < 100) {
    return { success: false };
  }
  
  const newPrestigeLevel = (user.prestigeLevel || 0) + 1;
  const apBonus = newPrestigeLevel * 1000;
  
  await db.update(users)
    .set({
      level: 1,
      xp: 0,
      totalXp: 0,
      xpToNextLevel: 100,
      prestigeLevel: newPrestigeLevel,
      ap: sql`${users.ap} + ${apBonus}`,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  
  await checkAndGrantAchievements(userId, { prestigeLevel: newPrestigeLevel });
  
  return { success: true, prestigeLevel: newPrestigeLevel, apBonus };
}

// Quest system
export const QUESTS = [
  { code: "DAILY_1_SESSION", title: "First Steps", description: "Complete 1 session today", type: "daily", requirement: 1, xpReward: 50, apReward: 10, icon: "🎯" },
  { code: "DAILY_3_SESSIONS", title: "Triple Threat", description: "Complete 3 sessions today", type: "daily", requirement: 3, xpReward: 150, apReward: 30, icon: "🔥" },
  { code: "DAILY_SCORE_70", title: "High Achiever", description: "Score 70+ in a session", type: "daily", requirement: 70, xpReward: 100, apReward: 25, icon: "⭐" },
  { code: "DAILY_COMBO_3", title: "Combo Starter", description: "Reach a 3x combo", type: "daily", requirement: 3, xpReward: 75, apReward: 15, icon: "🔗" },
  { code: "WEEKLY_10_SESSIONS", title: "Dedicated", description: "Complete 10 sessions this week", type: "weekly", requirement: 10, xpReward: 500, apReward: 100, icon: "📅" },
  { code: "WEEKLY_STREAK_5", title: "Consistent", description: "Maintain a 5-day streak", type: "weekly", requirement: 5, xpReward: 300, apReward: 75, icon: "🔥" },
  { code: "WEEKLY_PERFECT", title: "Perfectionist", description: "Get a perfect 100 score", type: "weekly", requirement: 100, xpReward: 1000, apReward: 250, icon: "💯" },
];

export async function seedQuests() {
  for (const q of QUESTS) {
    await db.insert(quests)
      .values(q)
      .onConflictDoNothing();
  }
}

export async function getUserQuests(userId: string) {
  const now = new Date();
  const dayStart = new Date(now.setHours(0, 0, 0, 0));
  const weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);
  
  const allQuests = await db.select().from(quests).where(eq(quests.isActive, true));
  const userQuestProgress = await db.select()
    .from(userQuests)
    .where(and(
      eq(userQuests.userId, userId),
      gte(userQuests.createdAt, dayStart)
    ));
  
  return allQuests.map(quest => {
    const progress = userQuestProgress.find(uq => uq.questId === quest.id);
    return {
      ...quest,
      progress: progress?.progress || 0,
      completed: progress?.completed || false,
      claimed: !!progress?.claimedAt,
    };
  });
}

export async function claimQuestReward(userId: string, questId: number): Promise<{ success: boolean; xp?: number; ap?: number }> {
  const [userQuest] = await db.select()
    .from(userQuests)
    .where(and(
      eq(userQuests.userId, userId),
      eq(userQuests.questId, questId),
      eq(userQuests.completed, true)
    ));
  
  if (!userQuest || userQuest.claimedAt) {
    return { success: false };
  }
  
  const [quest] = await db.select().from(quests).where(eq(quests.id, questId));
  if (!quest) return { success: false };
  
  await db.update(userQuests)
    .set({ claimedAt: new Date() })
    .where(eq(userQuests.id, userQuest.id));
  
  // Get current user to recalculate level
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return { success: false };
  
  // Recalculate level with new XP
  const xpReward = quest.xpReward || 0;
  const newTotalXp = (user.totalXp || 0) + xpReward;
  const levelInfo = getLevelFromTotalXp(newTotalXp);
  
  await db.update(users)
    .set({
      xp: levelInfo.xpInLevel,
      xpToNextLevel: levelInfo.xpToNextLevel,
      totalXp: newTotalXp,
      level: levelInfo.level,
      ap: sql`${users.ap} + ${quest.apReward}`,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  
  return { success: true, xp: xpReward, ap: quest.apReward || 0 };
}

// Power-up system
export const POWER_UPS = [
  { code: "XP_BOOST_2X", name: "Double XP", description: "2x XP for 1 hour", type: "xp_boost", multiplier: 200, duration: 3600, apCost: 100, icon: "⚡", tier: "free" },
  { code: "XP_BOOST_3X", name: "Triple XP", description: "3x XP for 30 minutes", type: "xp_boost", multiplier: 300, duration: 1800, apCost: 150, icon: "⚡⚡", tier: "free" },
  { code: "STREAK_SHIELD", name: "Streak Shield", description: "Protect your streak for 24 hours", type: "streak_shield", multiplier: 100, duration: 86400, apCost: 200, icon: "🛡️", tier: "free" },
  { code: "COMBO_EXTENDER", name: "Combo Extender", description: "Combos last 4 hours instead of 2", type: "combo_extender", multiplier: 100, duration: 14400, apCost: 150, icon: "🔗", tier: "free" },
  { code: "AP_MAGNET", name: "AP Magnet", description: "2x AP for 2 hours", type: "ap_boost", multiplier: 200, duration: 7200, apCost: 100, icon: "🧲", tier: "free" },
];

export async function seedPowerUps() {
  for (const p of POWER_UPS) {
    await db.insert(powerUps)
      .values(p)
      .onConflictDoNothing();
  }
}

export async function activatePowerUp(userId: string, powerUpCode: string): Promise<boolean> {
  const [powerUp] = await db.select().from(powerUps).where(eq(powerUps.code, powerUpCode));
  if (!powerUp) return false;
  
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user || (user.ap || 0) < (powerUp.apCost || 0)) return false;
  
  const expiresAt = new Date();
  expiresAt.setSeconds(expiresAt.getSeconds() + (powerUp.duration || 3600));
  
  await db.update(users)
    .set({
      ap: sql`${users.ap} - ${powerUp.apCost}`,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
  
  await db.insert(userPowerUps).values({
    userId,
    powerUpId: powerUp.id,
    expiresAt,
  });
  
  return true;
}

export async function getActivePowerUps(userId: string) {
  const now = new Date();
  
  return db.select()
    .from(userPowerUps)
    .innerJoin(powerUps, eq(userPowerUps.powerUpId, powerUps.id))
    .where(and(
      eq(userPowerUps.userId, userId),
      gte(userPowerUps.expiresAt, now)
    ));
}

// Get full gamification status
export async function getGamificationStatus(userId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return null;
  
  const levelInfo = getLevelFromTotalXp(user.totalXp || 0);
  const activePowerUps = await getActivePowerUps(userId);
  const userQuestsData = await getUserQuests(userId);
  
  return {
    level: user.level || 1,
    xp: levelInfo.xpInLevel,
    xpToNextLevel: levelInfo.xpToNextLevel,
    totalXp: user.totalXp || 0,
    ap: user.ap || 0,
    streak: user.streak || 0,
    longestStreak: user.longestStreak || 0,
    currentCombo: user.currentCombo || 0,
    highestCombo: user.highestCombo || 0,
    totalSessions: user.totalSessions || 0,
    highestScore: user.highestScore || 0,
    perfectScores: user.perfectScores || 0,
    prestigeLevel: user.prestigeLevel || 0,
    godModeActive: user.godModeActive && user.godModeExpires && new Date(user.godModeExpires) > new Date(),
    godModeExpires: user.godModeExpires,
    dailyBonusAvailable: !user.dailyBonusClaimed || (user.lastDailyBonusAt && !isSameDay(new Date(), new Date(user.lastDailyBonusAt))),
    dailyBonusDay: user.dailyBonusDay || 0,
    activePowerUps: activePowerUps.map(p => ({
      ...p.power_ups,
      expiresAt: p.user_power_ups.expiresAt,
    })),
    quests: userQuestsData,
  };
}
