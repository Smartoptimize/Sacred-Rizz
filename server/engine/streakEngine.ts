import type { User } from "@shared/schema";

export interface StreakResult {
  streak: number;
  longestStreak: number;
  streakBroken: boolean;
  streakBonus: number;
  multiplier: number;
}

export function calculateStreak(user: User): StreakResult {
  const now = new Date();
  const lastPlayed = user.lastPlayedAt ? new Date(user.lastPlayedAt) : null;
  
  let streak = user.streak || 0;
  let longestStreak = user.longestStreak || 0;
  let streakBroken = false;
  
  if (!lastPlayed) {
    streak = 1;
  } else {
    const hoursSinceLastPlay = (now.getTime() - lastPlayed.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceLastPlay < 24) {
      // Same day - no change
    } else if (hoursSinceLastPlay < 48) {
      // Next day - increment streak
      streak += 1;
    } else {
      // Streak broken
      streakBroken = true;
      streak = 1;
    }
  }
  
  if (streak > longestStreak) {
    longestStreak = streak;
  }
  
  // Calculate streak bonus XP
  const streakBonus = calculateStreakBonus(streak);
  const multiplier = calculateStreakMultiplier(streak);
  
  return { streak, longestStreak, streakBroken, streakBonus, multiplier };
}

function calculateStreakBonus(streak: number): number {
  if (streak >= 100) return 500;
  if (streak >= 30) return 200;
  if (streak >= 14) return 100;
  if (streak >= 7) return 50;
  if (streak >= 3) return 25;
  return 0;
}

function calculateStreakMultiplier(streak: number): number {
  // Returns percentage multiplier (100 = 1x, 150 = 1.5x, etc.)
  if (streak >= 100) return 300; // 3x
  if (streak >= 30) return 200;  // 2x
  if (streak >= 14) return 175;  // 1.75x
  if (streak >= 7) return 150;   // 1.5x
  if (streak >= 3) return 125;   // 1.25x
  return 100; // 1x
}

export function getStreakRewardTier(streak: number): string {
  if (streak >= 100) return "legendary";
  if (streak >= 30) return "epic";
  if (streak >= 14) return "rare";
  if (streak >= 7) return "uncommon";
  if (streak >= 3) return "common";
  return "none";
}
