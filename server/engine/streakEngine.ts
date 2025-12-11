import { UserGameStats } from "@prisma/client";

export function updateStreak(stats: UserGameStats): UserGameStats {
  const now = new Date();
  if (!stats.lastPlay) {
    stats.streak = 1;
  } else {
    const diff = (now.getTime() - stats.lastPlay.getTime()) / (1000 * 60 * 60 * 24);
    if (diff < 1.2) {
      // Logic for same-day play? 
      // If diff is very small (e.g. seconds), don't increment?
      // For now assuming daily check.
      // If played yesterday (approx), increment.
      stats.streak += 1;
    } else {
      stats.streak = 1;
    }
  }

  stats.lastPlay = now;
  return stats;
}
