interface GameStats {
  ap: number;
}

export function addAP(stats: GameStats, amount: number): GameStats {
  stats.ap += amount;
  return stats;
}
