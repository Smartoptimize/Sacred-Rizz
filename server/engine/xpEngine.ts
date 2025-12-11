interface GameStats {
  xp: number;
  level: number;
}

export function addXP(stats: GameStats, amount: number): GameStats {
  stats.xp += amount;

  // Level curve (simple, customizable)
  const xpNeeded = stats.level * 120;

  if (stats.xp >= xpNeeded) {
    stats.xp -= xpNeeded;
    stats.level += 1;
  }

  return stats;
}
