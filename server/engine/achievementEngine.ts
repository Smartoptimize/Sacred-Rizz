import { db } from "../db";
import { achievements, userAchievements, users } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export const ACHIEVEMENTS = {
  FIRST_SPARK: { code: "FIRST_SPARK", title: "First Spark", description: "Complete your first session", icon: "🔥", rarity: "common", xpReward: 50 },
  RISING_FLAME: { code: "RISING_FLAME", title: "Rising Flame", description: "Reach Level 5", icon: "💗", rarity: "common", xpReward: 100 },
  BLAZING_HEART: { code: "BLAZING_HEART", title: "Blazing Heart", description: "Reach Level 10", icon: "❤️‍🔥", rarity: "uncommon", xpReward: 200 },
  INFERNO: { code: "INFERNO", title: "Inferno", description: "Reach Level 25", icon: "🌋", rarity: "rare", xpReward: 500 },
  ETERNAL_FLAME: { code: "ETERNAL_FLAME", title: "Eternal Flame", description: "Reach Level 50", icon: "🌟", rarity: "epic", xpReward: 1000 },
  SACRED_ONE: { code: "SACRED_ONE", title: "The Sacred One", description: "Reach Level 100", icon: "👑", rarity: "legendary", xpReward: 5000 },
  
  STREAK_3: { code: "STREAK_3", title: "Getting Warm", description: "3-day streak", icon: "🔥", rarity: "common", xpReward: 75 },
  STREAK_7: { code: "STREAK_7", title: "On Fire", description: "7-day streak", icon: "🔥🔥", rarity: "uncommon", xpReward: 200 },
  STREAK_30: { code: "STREAK_30", title: "Unstoppable", description: "30-day streak", icon: "🔥🔥🔥", rarity: "rare", xpReward: 1000 },
  STREAK_100: { code: "STREAK_100", title: "Legendary Dedication", description: "100-day streak", icon: "💎🔥", rarity: "legendary", xpReward: 5000 },
  
  SCORE_50: { code: "SCORE_50", title: "Charmer", description: "Score 50+ in a session", icon: "✨", rarity: "common", xpReward: 50 },
  SCORE_70: { code: "SCORE_70", title: "Smooth Talker", description: "Score 70+ in a session", icon: "💫", rarity: "uncommon", xpReward: 150 },
  SCORE_85: { code: "SCORE_85", title: "Master of Rizz", description: "Score 85+ in a session", icon: "⚡", rarity: "rare", xpReward: 500 },
  SCORE_95: { code: "SCORE_95", title: "Divine Charmer", description: "Score 95+ in a session", icon: "👼", rarity: "epic", xpReward: 1000 },
  PERFECT_100: { code: "PERFECT_100", title: "Perfect Rizz", description: "Score 100 (perfect)", icon: "💯", rarity: "legendary", xpReward: 2500 },
  
  COMBO_5: { code: "COMBO_5", title: "Combo Starter", description: "5x combo streak", icon: "🔗", rarity: "common", xpReward: 100 },
  COMBO_10: { code: "COMBO_10", title: "Combo Master", description: "10x combo streak", icon: "⛓️", rarity: "uncommon", xpReward: 300 },
  COMBO_25: { code: "COMBO_25", title: "Combo God", description: "25x combo streak", icon: "💎", rarity: "rare", xpReward: 1000 },
  
  SOCIAL_FIRST_FOLLOW: { code: "SOCIAL_FIRST_FOLLOW", title: "Making Friends", description: "Follow your first user", icon: "🤝", rarity: "common", xpReward: 25 },
  SOCIAL_10_FOLLOWERS: { code: "SOCIAL_10_FOLLOWERS", title: "Popular", description: "Gain 10 followers", icon: "👥", rarity: "uncommon", xpReward: 200 },
  SOCIAL_100_FOLLOWERS: { code: "SOCIAL_100_FOLLOWERS", title: "Influencer", description: "Gain 100 followers", icon: "🌟", rarity: "rare", xpReward: 1000 },
  
  DUEL_FIRST_WIN: { code: "DUEL_FIRST_WIN", title: "First Victory", description: "Win your first duel", icon: "⚔️", rarity: "common", xpReward: 100 },
  DUEL_10_WINS: { code: "DUEL_10_WINS", title: "Challenger", description: "Win 10 duels", icon: "🏆", rarity: "uncommon", xpReward: 500 },
  DUEL_DOMINATOR: { code: "DUEL_DOMINATOR", title: "Duel Dominator", description: "Win 50 duels", icon: "👑", rarity: "epic", xpReward: 2500 },
  
  CLUB_FOUNDER: { code: "CLUB_FOUNDER", title: "Club Founder", description: "Create a club", icon: "🏛️", rarity: "uncommon", xpReward: 200 },
  CLUB_LEADER: { code: "CLUB_LEADER", title: "Club Leader", description: "Club reaches 50 members", icon: "👔", rarity: "rare", xpReward: 1000 },
  
  SESSIONS_10: { code: "SESSIONS_10", title: "Regular", description: "Complete 10 sessions", icon: "📅", rarity: "common", xpReward: 100 },
  SESSIONS_50: { code: "SESSIONS_50", title: "Dedicated", description: "Complete 50 sessions", icon: "📚", rarity: "uncommon", xpReward: 500 },
  SESSIONS_100: { code: "SESSIONS_100", title: "Veteran", description: "Complete 100 sessions", icon: "🎖️", rarity: "rare", xpReward: 1500 },
  SESSIONS_500: { code: "SESSIONS_500", title: "Legend", description: "Complete 500 sessions", icon: "🏅", rarity: "epic", xpReward: 5000 },
  
  PRESTIGE_1: { code: "PRESTIGE_1", title: "Prestige I", description: "Reach Prestige Level 1", icon: "⭐", rarity: "epic", xpReward: 2000 },
  PRESTIGE_5: { code: "PRESTIGE_5", title: "Prestige V", description: "Reach Prestige Level 5", icon: "🌟", rarity: "legendary", xpReward: 10000 },
  
  GOD_MODE: { code: "GOD_MODE", title: "God Mode Activated", description: "Activate God Mode", icon: "⚡👑⚡", rarity: "legendary", xpReward: 500 },
};

export async function seedAchievements() {
  for (const a of Object.values(ACHIEVEMENTS)) {
    await db.insert(achievements)
      .values(a)
      .onConflictDoNothing();
  }
}

export async function grantAchievement(userId: string, achievementCode: string): Promise<boolean> {
  const achievement = Object.values(ACHIEVEMENTS).find(a => a.code === achievementCode);
  if (!achievement) return false;

  const [savedAchievement] = await db.select()
    .from(achievements)
    .where(eq(achievements.code, achievementCode));

  if (!savedAchievement) {
    await db.insert(achievements).values(achievement);
    const [newAchievement] = await db.select()
      .from(achievements)
      .where(eq(achievements.code, achievementCode));
    if (!newAchievement) return false;
    
    await db.insert(userAchievements)
      .values({ userId, achievementId: newAchievement.id })
      .onConflictDoNothing();
    
    await db.update(users)
      .set({ xp: sql`${users.xp} + ${achievement.xpReward}`, totalXp: sql`${users.totalXp} + ${achievement.xpReward}` })
      .where(eq(users.id, userId));
    
    return true;
  }

  const [existing] = await db.select()
    .from(userAchievements)
    .where(eq(userAchievements.userId, userId));

  if (existing) return false;

  await db.insert(userAchievements)
    .values({ userId, achievementId: savedAchievement.id })
    .onConflictDoNothing();

  await db.update(users)
    .set({ xp: sql`${users.xp} + ${achievement.xpReward}`, totalXp: sql`${users.totalXp} + ${achievement.xpReward}` })
    .where(eq(users.id, userId));

  return true;
}

export async function checkAndGrantAchievements(userId: string, stats: {
  level?: number;
  streak?: number;
  score?: number;
  combo?: number;
  totalSessions?: number;
  prestigeLevel?: number;
  followers?: number;
  duelWins?: number;
}) {
  const granted: string[] = [];

  if (stats.level) {
    if (stats.level >= 5 && await grantAchievement(userId, "RISING_FLAME")) granted.push("RISING_FLAME");
    if (stats.level >= 10 && await grantAchievement(userId, "BLAZING_HEART")) granted.push("BLAZING_HEART");
    if (stats.level >= 25 && await grantAchievement(userId, "INFERNO")) granted.push("INFERNO");
    if (stats.level >= 50 && await grantAchievement(userId, "ETERNAL_FLAME")) granted.push("ETERNAL_FLAME");
    if (stats.level >= 100 && await grantAchievement(userId, "SACRED_ONE")) granted.push("SACRED_ONE");
  }

  if (stats.streak) {
    if (stats.streak >= 3 && await grantAchievement(userId, "STREAK_3")) granted.push("STREAK_3");
    if (stats.streak >= 7 && await grantAchievement(userId, "STREAK_7")) granted.push("STREAK_7");
    if (stats.streak >= 30 && await grantAchievement(userId, "STREAK_30")) granted.push("STREAK_30");
    if (stats.streak >= 100 && await grantAchievement(userId, "STREAK_100")) granted.push("STREAK_100");
  }

  if (stats.score) {
    if (stats.score >= 50 && await grantAchievement(userId, "SCORE_50")) granted.push("SCORE_50");
    if (stats.score >= 70 && await grantAchievement(userId, "SCORE_70")) granted.push("SCORE_70");
    if (stats.score >= 85 && await grantAchievement(userId, "SCORE_85")) granted.push("SCORE_85");
    if (stats.score >= 95 && await grantAchievement(userId, "SCORE_95")) granted.push("SCORE_95");
    if (stats.score >= 100 && await grantAchievement(userId, "PERFECT_100")) granted.push("PERFECT_100");
  }

  if (stats.combo) {
    if (stats.combo >= 5 && await grantAchievement(userId, "COMBO_5")) granted.push("COMBO_5");
    if (stats.combo >= 10 && await grantAchievement(userId, "COMBO_10")) granted.push("COMBO_10");
    if (stats.combo >= 25 && await grantAchievement(userId, "COMBO_25")) granted.push("COMBO_25");
  }

  if (stats.totalSessions) {
    if (stats.totalSessions >= 1 && await grantAchievement(userId, "FIRST_SPARK")) granted.push("FIRST_SPARK");
    if (stats.totalSessions >= 10 && await grantAchievement(userId, "SESSIONS_10")) granted.push("SESSIONS_10");
    if (stats.totalSessions >= 50 && await grantAchievement(userId, "SESSIONS_50")) granted.push("SESSIONS_50");
    if (stats.totalSessions >= 100 && await grantAchievement(userId, "SESSIONS_100")) granted.push("SESSIONS_100");
    if (stats.totalSessions >= 500 && await grantAchievement(userId, "SESSIONS_500")) granted.push("SESSIONS_500");
  }

  if (stats.prestigeLevel) {
    if (stats.prestigeLevel >= 1 && await grantAchievement(userId, "PRESTIGE_1")) granted.push("PRESTIGE_1");
    if (stats.prestigeLevel >= 5 && await grantAchievement(userId, "PRESTIGE_5")) granted.push("PRESTIGE_5");
  }

  return granted;
}
