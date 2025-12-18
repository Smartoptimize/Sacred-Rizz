import { db } from "../db";
import { users } from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { getLevelFromTotalXp } from "./gameEngine";

export const XP_CATEGORIES = {
  FOUNDATION: "foundation",
  PRACTICE: "practice",
  LIVE_EXPOSURE: "live_exposure",
  REAL_WORLD: "real_world",
} as const;

export const XP_REWARDS = {
  [XP_CATEGORIES.FOUNDATION]: {
    personality_form: { xp: 50, oneTime: true, id: "personality_form" },
    love_languages: { xp: 50, oneTime: true, id: "love_languages" },
    mbti_assessment: { xp: 50, oneTime: true, id: "mbti_assessment" },
    enneagram_assessment: { xp: 50, oneTime: true, id: "enneagram_assessment" },
    cosmic_identity: { xp: 75, oneTime: true, id: "cosmic_identity" },
    first_horoscope: { xp: 50, oneTime: true, id: "first_horoscope" },
    first_tarot: { xp: 50, oneTime: true, id: "first_tarot" },
  },
  [XP_CATEGORIES.PRACTICE]: {
    ai_session_base: { xp: 30, dailyCap: 5 },
    ai_session_deep: { xp: 50, dailyCap: 3 },
    improvement_bonus: { xp: 20, dailyCap: 3 },
    high_score_70: { xp: 25, dailyCap: 2 },
    high_score_85: { xp: 50, dailyCap: 2 },
    high_score_95: { xp: 75, dailyCap: 1 },
    perfect_100: { xp: 100, dailyCap: 1 },
  },
  [XP_CATEGORIES.LIVE_EXPOSURE]: {
    speed_date_participation: { xp: 150, dailyCap: 3 },
    speed_date_connection: { xp: 50, dailyCap: 3 },
    group_voice_room: { xp: 100, dailyCap: 2 },
  },
  [XP_CATEGORIES.REAL_WORLD]: {
    event_attendance: { xp: 300, dailyCap: 1 },
    event_reflection: { xp: 100, dailyCap: 1 },
    verified_interaction: { xp: 500, weeklyLimit: 3 },
  },
};

export const DAILY_XP_CAPS = {
  [XP_CATEGORIES.FOUNDATION]: 375,
  [XP_CATEGORIES.PRACTICE]: 300,
  [XP_CATEGORIES.LIVE_EXPOSURE]: 500,
  [XP_CATEGORIES.REAL_WORLD]: 500,
};

export const EXPOSURE_MULTIPLIERS = {
  [XP_CATEGORIES.FOUNDATION]: 1.0,
  [XP_CATEGORIES.PRACTICE]: 1.0,
  [XP_CATEGORIES.LIVE_EXPOSURE]: 3.0,
  [XP_CATEGORIES.REAL_WORLD]: 5.0,
};

export interface XpAwardResult {
  success: boolean;
  xpAwarded: number;
  category: string;
  reason?: string;
  capped?: boolean;
  newLevel?: number;
  leveledUp?: boolean;
}

function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate();
}

export async function awardXp(
  userId: string,
  category: keyof typeof XP_CATEGORIES,
  rewardKey: string,
  multiplier: number = 1.0
): Promise<XpAwardResult> {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) {
    return { success: false, xpAwarded: 0, category, reason: "User not found" };
  }

  // Auto-reset daily XP caps at midnight
  const now = new Date();
  let currentDailyXp = user.dailyXpByCategory || {};
  const lastReset = user.lastDailyXpReset ? new Date(user.lastDailyXpReset) : null;
  
  if (!lastReset || !isSameDay(now, lastReset)) {
    currentDailyXp = {};
    await db.update(users)
      .set({
        dailyXpByCategory: {},
        lastDailyXpReset: now,
      })
      .where(eq(users.id, userId));
  }

  const categoryRewards = XP_REWARDS[category as keyof typeof XP_REWARDS];
  if (!categoryRewards) {
    return { success: false, xpAwarded: 0, category, reason: "Invalid category" };
  }

  const reward = categoryRewards[rewardKey as keyof typeof categoryRewards] as { xp: number; oneTime?: boolean; dailyCap?: number } | undefined;
  if (!reward) {
    return { success: false, xpAwarded: 0, category, reason: "Invalid reward key" };
  }

  let baseXp = reward.xp;
  let xpToAward = Math.floor(baseXp * multiplier);

  const dailyCap = DAILY_XP_CAPS[category as keyof typeof DAILY_XP_CAPS] || 300;
  const todayXpInCategory = (currentDailyXp as Record<string, number>)[category] || 0;
  
  let capped = false;
  if (todayXpInCategory + xpToAward > dailyCap) {
    xpToAward = Math.max(0, dailyCap - todayXpInCategory);
    capped = true;
  }

  if (xpToAward === 0) {
    return { 
      success: false, 
      xpAwarded: 0, 
      category, 
      reason: "Daily cap reached for this category",
      capped: true 
    };
  }

  const newTotalXp = (user.totalXp || 0) + xpToAward;
  const levelInfo = getLevelFromTotalXp(newTotalXp);
  const leveledUp = levelInfo.level > (user.level || 1);

  const updatedCategoryXp = { 
    ...(currentDailyXp as Record<string, number>), 
    [category]: todayXpInCategory + xpToAward 
  };

  await db.update(users)
    .set({
      xp: levelInfo.xpInLevel,
      xpToNextLevel: levelInfo.xpToNextLevel,
      totalXp: newTotalXp,
      level: levelInfo.level,
      dailyXpByCategory: updatedCategoryXp,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));

  return {
    success: true,
    xpAwarded: xpToAward,
    category,
    capped,
    newLevel: levelInfo.level,
    leveledUp,
  };
}

export async function awardLiveExposureXp(
  userId: string,
  type: "speed_date_participation" | "speed_date_connection" | "group_voice_room"
): Promise<XpAwardResult> {
  const multiplier = EXPOSURE_MULTIPLIERS[XP_CATEGORIES.LIVE_EXPOSURE];
  return awardXp(userId, "LIVE_EXPOSURE", type, multiplier);
}

export async function awardPracticeXp(
  userId: string,
  score: number
): Promise<XpAwardResult> {
  let rewardKey = "ai_session_base";
  if (score >= 100) {
    rewardKey = "perfect_100";
  } else if (score >= 95) {
    rewardKey = "high_score_95";
  } else if (score >= 85) {
    rewardKey = "high_score_85";
  } else if (score >= 70) {
    rewardKey = "high_score_70";
  }
  
  return awardXp(userId, "PRACTICE", rewardKey);
}

export async function awardFoundationXp(
  userId: string,
  type: keyof typeof XP_REWARDS.foundation
): Promise<XpAwardResult> {
  const user = await db.select().from(users).where(eq(users.id, userId));
  if (!user[0]) {
    return { success: false, xpAwarded: 0, category: "FOUNDATION", reason: "User not found" };
  }

  const completedFoundation = user[0].completedFoundationXp || [];
  if (completedFoundation.includes(type)) {
    return { 
      success: false, 
      xpAwarded: 0, 
      category: "FOUNDATION", 
      reason: "Already claimed (one-time reward)" 
    };
  }

  const result = await awardXp(userId, "FOUNDATION", type);
  
  if (result.success) {
    await db.update(users)
      .set({
        completedFoundationXp: [...completedFoundation, type],
      })
      .where(eq(users.id, userId));
  }
  
  return result;
}

export async function resetDailyXpCaps(userId: string): Promise<void> {
  await db.update(users)
    .set({
      dailyXpByCategory: {},
      lastDailyXpReset: new Date(),
    })
    .where(eq(users.id, userId));
}
