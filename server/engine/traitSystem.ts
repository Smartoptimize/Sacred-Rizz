// Trait Unlock System
// Controls which traits are visible and scored based on user progression

export interface TraitState {
  name: string;
  displayName: string;
  unlocked: boolean;
  unlockedAt?: number; // Session count when unlocked
  description: string;
  isPrimary: boolean;
}

export interface TraitProgress {
  trait: string;
  currentScore: number;
  previousScore?: number;
  trend: "improving" | "stable" | "needs_work";
  growthMessage: string;
}

// Trait hierarchy: Primary traits unlock first, advanced traits require progression
export const TRAIT_UNLOCK_REQUIREMENTS = {
  presence: { minSessions: 0, isPrimary: true }, // Always unlocked - foundational
  warmth: { minSessions: 0, isPrimary: true },   // Always unlocked - foundational  
  confidence: { minSessions: 2, isPrimary: false }, // Unlocks after 2 sessions
  playfulness: { minSessions: 5, isPrimary: false }, // Unlocks after 5 sessions
  courage: { minSessions: 5, isPrimary: false },     // Unlocks after 5 sessions
};

export function getUnlockedTraits(totalSessions: number): TraitState[] {
  const traits: TraitState[] = [];
  
  for (const [traitName, req] of Object.entries(TRAIT_UNLOCK_REQUIREMENTS)) {
    const unlocked = totalSessions >= req.minSessions;
    traits.push({
      name: traitName,
      displayName: traitName.charAt(0).toUpperCase() + traitName.slice(1),
      unlocked,
      unlockedAt: unlocked ? req.minSessions : undefined,
      description: getTraitDescription(traitName),
      isPrimary: req.isPrimary,
    });
  }
  
  return traits;
}

function getTraitDescription(trait: string): string {
  switch (trait) {
    case "presence":
      return "Being fully engaged and attentive in the moment";
    case "warmth":
      return "Expressing genuine kindness and emotional connection";
    case "confidence":
      return "Speaking with conviction and self-assurance";
    case "playfulness":
      return "Adding lightness, humor, and creative energy";
    case "courage":
      return "Being bold and expressing authentic desires";
    default:
      return "";
  }
}

// Generate growth-framed feedback instead of raw scores
export function generateGrowthFeedback(
  currentScores: { confidence: number; warmth: number; playfulness: number; courage: number; presence: number },
  previousScores?: { confidence: number; warmth: number; playfulness: number; courage: number; presence: number },
  totalSessions: number = 0
): TraitProgress[] {
  const progress: TraitProgress[] = [];
  const unlockedTraits = getUnlockedTraits(totalSessions);
  
  for (const trait of unlockedTraits) {
    if (!trait.unlocked) continue;
    
    const current = currentScores[trait.name as keyof typeof currentScores];
    const previous = previousScores?.[trait.name as keyof typeof previousScores];
    
    let trend: "improving" | "stable" | "needs_work";
    let growthMessage: string;
    
    if (previous !== undefined) {
      const diff = current - previous;
      if (diff >= 2) {
        trend = "improving";
        growthMessage = getImprovingMessage(trait.name, diff);
      } else if (diff >= -1) {
        trend = "stable";
        growthMessage = getStableMessage(trait.name, current);
      } else {
        trend = "needs_work";
        growthMessage = getNeedsWorkMessage(trait.name);
      }
    } else {
      // First session for this trait
      trend = current >= 14 ? "improving" : current >= 10 ? "stable" : "needs_work";
      growthMessage = getFirstSessionMessage(trait.name, current);
    }
    
    progress.push({
      trait: trait.name,
      currentScore: current,
      previousScore: previous,
      trend,
      growthMessage,
    });
  }
  
  return progress;
}

function getImprovingMessage(trait: string, improvement: number): string {
  const messages: Record<string, string[]> = {
    presence: [
      "Your presence is deepening - you're really here now",
      "You're becoming more grounded in the moment",
      "I can feel you leaning in more",
    ],
    warmth: [
      "Your warmth is radiating more naturally",
      "There's a beautiful softness emerging in your words",
      "Your connection energy is growing",
    ],
    confidence: [
      "Your voice carries more weight now",
      "You're owning your words more fully",
      "There's a new steadiness in how you speak",
    ],
    playfulness: [
      "Your playful side is coming through beautifully",
      "You're finding your creative spark",
      "The lightness in your energy is refreshing",
    ],
    courage: [
      "You're stepping into bolder territory",
      "Your willingness to go deeper is showing",
      "That took courage - and it shows",
    ],
  };
  
  const traitMessages = messages[trait] || ["You're growing in this area"];
  return traitMessages[Math.floor(Math.random() * traitMessages.length)];
}

function getStableMessage(trait: string, score: number): string {
  if (score >= 15) {
    return `Your ${trait} remains strong and consistent`;
  } else if (score >= 12) {
    return `Your ${trait} is steady - keep building on this foundation`;
  } else {
    return `Your ${trait} is developing - each session brings growth`;
  }
}

function getNeedsWorkMessage(trait: string): string {
  const messages: Record<string, string> = {
    presence: "Take a breath - being present is a practice, not a performance",
    warmth: "Let your natural kindness flow - no need to force it",
    confidence: "Confidence ebbs and flows - this is part of the journey",
    playfulness: "Sometimes we need to relax into playfulness - don't overthink it",
    courage: "Courage isn't constant - every bold moment counts",
  };
  
  return messages[trait] || "Growth isn't linear - keep showing up";
}

function getFirstSessionMessage(trait: string, score: number): string {
  if (score >= 15) {
    return `Strong start with ${trait} - you have natural ability here`;
  } else if (score >= 12) {
    return `Good foundation in ${trait} - this will grow with practice`;
  } else {
    return `${trait.charAt(0).toUpperCase() + trait.slice(1)} takes time to develop - you're on the path`;
  }
}

// Calculate overall session summary with encouragement
export function generateSessionSummary(
  score: number,
  traitProgress: TraitProgress[],
  totalSessions: number
): string {
  const improving = traitProgress.filter(t => t.trend === "improving").length;
  const newlyUnlocked = getUnlockedTraits(totalSessions).filter(
    t => t.unlocked && t.unlockedAt === totalSessions
  );
  
  let summary = "";
  
  // Acknowledge newly unlocked traits
  if (newlyUnlocked.length > 0) {
    summary += `You've unlocked ${newlyUnlocked.map(t => t.displayName).join(" and ")}! `;
  }
  
  // Overall progress message
  if (score >= 85) {
    summary += "This was a powerful session. You're developing real presence.";
  } else if (score >= 70) {
    summary += "Solid practice today. Your growth is visible.";
  } else if (score >= 55) {
    summary += "Every session builds your foundation. You're on the right path.";
  } else {
    summary += "Showing up is what matters. Trust the process.";
  }
  
  // Growth acknowledgment
  if (improving >= 3) {
    summary += " Multiple areas are improving - your practice is paying off.";
  } else if (improving >= 1) {
    summary += " Keep building on what's working.";
  }
  
  return summary;
}
